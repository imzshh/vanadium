import React, { Component } from 'react';
import PropTypes from 'prop-types';
import * as reduxUtility from '../utilities/reduxUtility';
import * as uploadUtility from '../utilities/uploadUtility';
import * as webtopUtility from '../utilities/webtopUtility';
import * as reportApi from '../apis/reportApi';
import uuid from 'node-uuid';

import { Button, Form, Input, message } from 'antd';
const createForm = Form.create;

import SettingSummaryNodeModal from '../components/SettingSummaryNodeModal';
import AddImgBox from '../components/AddImgBox';
import AddNodeBox from '../components/AddNodeBox';

class EditSummaryChartPage extends Component {
    constructor(props) {
        super(props);
        this.state = {
            reportTitle: '',
            components: [],
            currentComponents: [],
            selectedComponentId: null,
            masterComponentId: null,
            settingNodeModalVisible: false,
            SettingSummaryNodeModal: createForm()(SettingSummaryNodeModal),
        };
        this.isSaveSummaryChartFinishedFlag = true;
        this.summaryChartBoxCoordinate = {
            y: 90,
            x: 200,
        };
    }

    render() {
        const { lang } = this.props;
        const { reportTitle, settingNodeModalVisible, SettingSummaryNodeModal, currentComponents, selectedComponentId, editCoordinate } = this.state;
        let addImgHtml = [],
            addNodeHtml = [];
        if (currentComponents && currentComponents.length) {
            currentComponents.forEach((component) => {
                let coordinate = null;
                if (component.id == selectedComponentId) {
                    coordinate = editCoordinate;
                }
                if (component.type == 'PartPicture') {
                    const imgHtml = (
                        <AddImgBox
                            data={component}
                            key={component.id}
                            init={this.summaryChartBoxCoordinate}
                            isDrag={true}
                            editCoordinate={coordinate}
                            onChange={this.handleGetEditedImgStyleData.bind(this)}
                            onEditImg={this.handleEditCurrentImgStyle.bind(this)}
                            onDelete={this.handleDeleteCurrentImgComponent.bind(this)}
                        />
                    );
                    addImgHtml.push(imgHtml);
                } else if (component.type == 'PartSummary') {
                    const nodeHtml = (
                        <AddNodeBox
                            subNode={component.subComponents}
                            data={component}
                            key={component.id}
                            parentId={component.id}
                            init={this.summaryChartBoxCoordinate}
                            isDrag={true}
                            editCoordinate={coordinate}
                            onEditNode={this.handleEditCurrentNodeStyle.bind(this)}
                            onDelete={this.handleDeleteCurrentNodeComponent.bind(this)}
                            onAddSubNode={this.handleSettingSubNode.bind(this)}
                            onChange={this.handleGetEditedNodeStyleData.bind(this)}
                        />
                    );
                    addNodeHtml.push(nodeHtml);
                }
            });
        }
        return (
            <div>
                <div className="v-summary-chart-tools">
                    <ul className="v-station-report-name-ul">
                        <li>{lang.name}</li>
                        <li>
                            <Input value={reportTitle} onChange={this.handleReportNameChange.bind(this)} />
                        </li>
                        <li className="v-toolbar">
                            <Button onClick={this.handleAddNodeClick.bind(this)}>{lang.addNode}</Button>
                            <Button className="v-position-relative">
                                {lang.addImg}
                                <input type="file" className="v-update-file-input" onChange={this.handleAddImgClick.bind(this)} />
                            </Button>
                            <Button onClick={this.handleBackUpLevel.bind(this)}>{lang.backSuperior}</Button>
                            <Button onClick={this.handleBtnSaveChartClick.bind(this)}>{lang.save}</Button>
                        </li>
                    </ul>
                </div>
                <div
                    className="v-summary-chart-content"
                    onDragOver={this.handleDragOver.bind(this)}
                    onMouseMove={this.handleSvgMouseMoveClick.bind(this)}
                    onMouseUp={this.handleSvgMouseUpClick.bind(this)}
                >
                    {addImgHtml}
                    {addNodeHtml}
                </div>
                <SettingSummaryNodeModal
                    key={3}
                    visible={settingNodeModalVisible}
                    data={{}}
                    onChange={this.handleSettingSummaryNodeChange.bind(this)}
                    onShowModal={this.handleShowOrHideSettingNodeModal.bind(this)}
                />
            </div>
        );
    }

    componentWillMount() {
        const { appState } = this.props;
        const isLite = webtopUtility.isLiteApp(appState);
        if (isLite) {
            this.context.router.push('/liteInfo');
        }
    }

    componentDidMount() {
        this.isMountedFlag = true;
        const { reportId } = this.props.params;
        this.loadReportById(reportId);
        const { repositories, listRepositories } = this.props;
        if (!repositories || !repositories.length) {
            listRepositories();
        }
    }

    componentWillReceiveProps(nextProps) {
        const { reportId } = nextProps.params;
        let isUpdate = reportId != this.props.params.reportId;
        if (isUpdate) {
            if (reportId && reportId != 'new') {
                this.loadReportById(reportId);
            } else {
                this.setState({
                    reportTitle: '',
                    components: [],
                    currentComponents: [],
                    selectedComponentId: null,
                    masterComponentId: null,
                });
            }
        }
    }

    componentWillUnmount() {
        this.isMountedFlag = false;
    }

    handleSettingSubNode(subNode, index) {
        this.initCurrentComponents(subNode, index);
    }

    handleBackUpLevel() {
        const { masterComponentId, components } = this.state;
        const loop = (data, parentComponent) => {
            if (!data || !data.length) {
                return null;
            }
            data.forEach((item) => {
                const subComponents = item.subComponents;
                let isContinue = true,
                    componentId = null,
                    currentComponents = [];
                if (item.id == masterComponentId && item.type == 'PartSummary') {
                    const config = item.config;
                    if (config.targetType == 'Node') {
                        isContinue = false;
                        if (parentComponent) {
                            currentComponents = parentComponent.subComponents;
                            componentId = parentComponent.id;
                        } else {
                            currentComponents = components;
                            componentId = null;
                        }
                    }
                } else if (!masterComponentId) {
                    isContinue = false;
                    currentComponents = components;
                    componentId = null;
                }
                if (isContinue) {
                    loop(subComponents, item);
                } else {
                    this.setState({
                        currentComponents: currentComponents,
                        masterComponentId: componentId,
                    });
                }
            });
        };
        loop(components);
    }

    initSummarySubComponents(components, parentId) {
        let imgList = [],
            nodeList = [];
        if (components && components.length) {
            components.forEach((component) => {
                if (component.componentType == 'PartSummary') {
                    const config = component.componentConfig;
                    let subComponents = [];
                    const subNodeComponents = component.subComponents;
                    const nodeObj = {
                        type: 'PartSummary',
                        id: component.id,
                        left: component.left,
                        top: component.top,
                        width: component.width,
                        height: component.height,
                        imageData: config.imageData,
                        config: config,
                    };
                    if (config.targetType == 'Node') {
                        nodeObj.masterComponentId = parentId;
                    }
                    if (subNodeComponents) {
                        subComponents = this.initSummarySubComponents(subNodeComponents, component.id);
                    }
                    nodeObj.subComponents = subComponents;
                    nodeList.push(nodeObj);
                } else if (component.componentType == 'PartPicture') {
                    const imgObj = {
                        id: component.id,
                        type: 'PartPicture',
                        left: component.left,
                        top: component.top,
                        width: component.width,
                        height: component.height,
                        imageData: component.componentConfig.imageData,
                    };
                    imgList.push(imgObj);
                }
            });
        }
        return [].concat(imgList, nodeList);
    }

    initCurrentComponents(components, masterComponentId) {
        this.setState({
            currentComponents: components,
            masterComponentId: masterComponentId,
        });
    }

    changeCurrentComponents(list, editId) {
        if (!list) {
            return null;
        }
        const { components } = this.state;
        let newList = [].concat(components);
        if (editId) {
            const loop = (data) => {
                if (!data || !data.length) {
                    return null;
                }
                data.forEach((item) => {
                    const subComponents = item.subComponents;
                    let isContinue = true;
                    if (item.id == editId) {
                        isContinue = false;
                        item.subComponents = list;
                    }
                    if (isContinue) {
                        loop(subComponents);
                    }
                });
            };
            loop(newList);
        } else {
            newList = list;
        }
        this.setState({
            currentComponents: list,
            components: newList,
        });
    }

    handleDragOver(e) {
        e = e || window.event;
        e.preventDefault();
        return true;
    }

    handleSvgMouseMoveClick(e) {
        e = e || window.event;
        e.stopPropagation();
        if (this.editFlag) {
            this.setState({
                editCoordinate: {
                    x: e.pageX,
                    y: e.pageY,
                },
            });
        }
    }

    handleSvgMouseUpClick(e) {
        e = e || window.event;
        e.stopPropagation();
        this.editFlag = false;
    }

    handleAddImgClick(e) {
        const { repositories, setError } = this.props;
        let f = e.target.files[0];
        let ireg = /image\/.*/i;
        if (f.type.match(ireg)) {
            uploadUtility.uploadImage(f, repositories, (err, data) => {
                if (err) {
                    setError && setError(err);
                    return false;
                }
                this.settingImgArgument(data.imgData);
            });
        }
    }

    handleEditCurrentImgStyle(index, isEdit) {
        this.editFlag = isEdit;
        this.setState({
            selectedComponentId: index,
        });
    }

    handleDeleteCurrentImgComponent(selectedComponentId) {
        const { currentComponents, masterComponentId } = this.state;
        const newList = [].concat(currentComponents);
        newList.forEach((item, index) => {
            if (item.id == selectedComponentId) {
                newList.splice(index, 1);
            }
        });
        this.changeCurrentComponents(newList, masterComponentId);
        this.setState({
            selectedComponentId: null,
        });
    }

    handleGetEditedImgStyleData(style, selectedComponentId) {
        const { currentComponents, masterComponentId } = this.state;
        const newList = [].concat(currentComponents);
        newList.forEach((item, index) => {
            if (item.id == selectedComponentId) {
                style.type = 'PartPicture';
                style.id = item.id;
                style.masterComponentId = item.masterComponentId;
                newList[index] = style;
            }
        });
        this.changeCurrentComponents(newList, masterComponentId);
    }

    handleEditCurrentNodeStyle(index, isEdit) {
        this.editFlag = isEdit;
        this.setState({
            selectedComponentId: index,
        });
    }

    handleDeleteCurrentNodeComponent(selectedComponentId) {
        const { currentComponents, masterComponentId } = this.state;
        const newList = [].concat(currentComponents);
        newList.forEach((item, index) => {
            if (item.id == selectedComponentId) {
                newList.splice(index, 1);
            }
        });
        this.changeCurrentComponents(newList, masterComponentId);
        this.setState({
            selectedComponentId: null,
        });
    }

    handleGetEditedNodeStyleData(style, selectedComponentId) {
        const { currentComponents, masterComponentId } = this.state;
        const newList = [].concat(currentComponents);
        newList.forEach((item, index) => {
            if (item.id == selectedComponentId) {
                style.type = 'PartSummary';
                style.id = item.id;
                style.subComponents = item.subComponents;
                style.masterComponentId = item.masterComponentId;
                newList[index] = style;
            }
        });
        this.changeCurrentComponents(newList, masterComponentId);
    }

    settingImgArgument(imgData) {
        const { currentComponents, masterComponentId } = this.state;
        const list = [].concat(currentComponents);
        const newData = {
            type: 'PartPicture',
            masterComponentId: masterComponentId,
            left: 0,
            id: uuid.v1(),
            top: 0,
            width: 200,
            height: 200,
            imageData: imgData,
        };
        list.push(newData);
        this.changeCurrentComponents(list, masterComponentId);
        this.setState({
            selectedComponentId: newData.id,
        });
    }

    handleSettingSummaryNodeChange(values) {
        if (values) {
            const { currentComponents, masterComponentId } = this.state;
            const list = [].concat(currentComponents);
            const newData = {
                type: 'PartSummary',
                id: uuid.v1(),
                left: 0,
                top: 0,
                width: 180,
                height: 200,
                masterComponentId: masterComponentId,
                subComponents: [],
                imageData: '',
                config: values,
            };
            list.push(newData);
            this.changeCurrentComponents(list, masterComponentId);
            this.setState({
                selectedComponentId: newData.id,
            });
        }
    }

    handleShowOrHideSettingNodeModal(visible) {
        this.setState({
            settingNodeModalVisible: visible,
        });
    }

    handleAddNodeClick() {
        this.setState({
            settingNodeModalVisible: true,
            SettingSummaryNodeModal: createForm()(SettingSummaryNodeModal),
        });
    }

    handleReportNameChange(e) {
        this.setState({
            reportTitle: e.target.value,
        });
    }

    loadReportById(reportId) {
        if (reportId) {
            reportApi.getReportById(reportId).then(({ response, body }) => {
                var report = body.report;
                if (!report) {
                    return;
                }
                let reportDetail = report.detail;
                const components = this.initSummarySubComponents(reportDetail.components);
                if (components) {
                    this.initCurrentComponents(components);
                }
                if (this.isMountedFlag) {
                    this.setState({
                        components: components,
                        reportTitle: report.name,
                    });
                }
            });
        }
    }

    trimWillSaveStationChartData(components) {
        let list = [];
        if (components && components.length) {
            components.forEach((component, index) => {
                if (component.type == 'PartSummary') {
                    let configObj = { imageData: component.imageData };
                    if (component.config) {
                        configObj = Object.assign({}, component.config, configObj);
                    }
                    let subComponents = [];
                    if (component.subComponents) {
                        subComponents = this.trimWillSaveStationChartData(component.subComponents);
                    }
                    let nodeObj = {
                        componentConfig: configObj,
                        componentType: 'PartSummary',
                        subComponents: subComponents || [],
                        id: component.id,
                        left: component.left,
                        top: component.top,
                        height: component.height,
                        width: component.width,
                        zIndex: 0,
                    };
                    list.push(nodeObj);
                } else if (component.type == 'PartPicture') {
                    let imgObj = {
                        componentConfig: {
                            imageData: component.imageData,
                        },
                        componentType: 'PartPicture',
                        id: component.id,
                        left: component.left,
                        top: component.top,
                        height: component.height,
                        width: component.width,
                        zIndex: 0,
                    };
                    list.push(imgObj);
                }
            });
        }
        return list;
    }

    handleBtnSaveChartClick() {
        const { lang, listSummaryReportsRequest } = this.props;
        const { reportId } = this.props.params;
        const { components, reportTitle } = this.state;
        if (!this.isSaveSummaryChartFinishedFlag) {
            return;
        }
        if (!reportTitle) {
            message.error(lang.noSettingName);
            return;
        }
        const report = {
            targetType: 'Shop',
            category: 'PartSummaryReport',
            name: reportTitle,
            detail: {
                components: this.trimWillSaveStationChartData(components),
            },
        };
        this.isSaveSummaryChartFinishedFlag = false;
        if (reportId) {
            report.id = reportId;
            reportApi
                .updateReport({ report, reportId })
                .then(({ response, body }) => {
                    if (this.isMountedFlag) {
                        this.isSaveSummaryChartFinishedFlag = true;
                        message.success(lang.editSuccessfully);
                        const url = `/summary/${reportId}`;
                        this.context.router.push(url);
                    }
                })
                .catch((err) => {
                    this.isSaveSummaryChartFinishedFlag = true;
                    this.props.setError(err);
                });
        } else {
            reportApi
                .createReport({ report })
                .then(({ response, body }) => {
                    if (this.isMountedFlag) {
                        this.isSaveSummaryChartFinishedFlag = true;
                        message.success(lang.addSuccessfully);
                        const report = body.report;
                        if (report) {
                            const url = `/summary/${report.id}`;
                            this.context.router.push(url);
                        }
                    }
                })
                .then(() => {
                    const options = {
                        targetType: 'Shop',
                        category: 'PartSummaryReport',
                    };
                    listSummaryReportsRequest && listSummaryReportsRequest(options);
                })
                .catch((err) => {
                    this.isSaveSummaryChartFinishedFlag = true;
                    this.props.setError(err);
                });
        }
    }
}

EditSummaryChartPage.contextTypes = {
    router: PropTypes.object.isRequired,
};

export default reduxUtility.connectComponent({
    component: EditSummaryChartPage,
    stateProps: ['lang', 'appState', 'summaryReports', 'repositories'],
    actionProps: ['setError', 'listSummaryReportsRequest', 'listRepositories'],
});
