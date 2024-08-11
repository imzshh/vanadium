/**
 * Created by benyue.liu on 2016/9/7.
 */
import React, { Component } from 'react';
import PropTypes from 'prop-types';
import uuid from 'node-uuid';
import * as reduxUtility from '../utilities/reduxUtility';
import * as uploadUtility from '../utilities/uploadUtility';
import * as webtopUtility from '../utilities/webtopUtility';

import AddImgBox from '../components/AddImgBox';
import AddNoteBox from '../components/AddNoteBox';
import AddLineBox from '../components/AddLineBox';
import AddFixtureBox from '../components/AddFixtureBox';
import SettingFixtureNameModal from '../components/SettingFixtureNameModal';
import { Button, Input, message } from 'antd';

import { getReportById, createReport, updateReport } from '../apis/reportApi.js';

class EditStationChartPage extends Component {
    constructor(props) {
        super(props);
        this.state = {
            settingFixtureModalVisible: false,
            reportName: '',
            components: [],
            editLine: false,
            selectedComponentId: null,
            editCoordinate: null,
        };
        this.isSaveStationChartFinishedFlag = true;
        this.stationChartBoxCoordinate = {
            y: 130,
            x: 420,
        };
    }

    render() {
        const { lang } = this.props;
        const { stationId } = this.props.params;
        const { reportName, editLine, settingFixtureModalVisible, editCoordinate, selectedComponentId, components } = this.state;
        let addImgHtml = [],
            addNoteHtml = [],
            addFixtureHtml = [],
            addLineHtml = [];
        if (components && components.length) {
            components.forEach((component) => {
                let coordinate = null;
                if (selectedComponentId == component.id) {
                    coordinate = editCoordinate;
                }
                if (component.componentType == 'FixtureStatusInfo') {
                    const fixtureHtml = (
                        <AddFixtureBox
                            stationId={stationId}
                            data={component}
                            key={component.id}
                            isDrag={!editLine}
                            onChange={this.handleGetEditedFixtureStyleData.bind(this)}
                            onDelete={this.handleDeleteCurrentFixtureComponent.bind(this)}
                        />
                    );
                    addFixtureHtml.push(fixtureHtml);
                } else if (component.componentType == 'PartPicture') {
                    const imgHtml = (
                        <AddImgBox
                            data={component}
                            key={component.id}
                            init={this.stationChartBoxCoordinate}
                            isDrag={!editLine}
                            editCoordinate={coordinate}
                            onChange={this.handleGetEditedImgStyleData.bind(this)}
                            onEditImg={this.handleEditCurrentImgStyle.bind(this)}
                            onDelete={this.handleDeleteCurrentImgComponent.bind(this)}
                        />
                    );
                    addImgHtml.push(imgHtml);
                } else if (component.componentType == 'Note') {
                    const noteHtml = (
                        <AddNoteBox
                            data={component}
                            key={component.id}
                            init={this.stationChartBoxCoordinate}
                            isDrag={!editLine}
                            editCoordinate={coordinate}
                            onChange={this.handleGetEditedNoteStyleData.bind(this)}
                            onEditNote={this.handleEditCurrentNoteStyle.bind(this)}
                            onDelete={this.handleDeleteCurrentNoteComponent.bind(this)}
                        />
                    );
                    addNoteHtml.push(noteHtml);
                } else if (component.componentType == 'Line') {
                    const lineHtml = (
                        <AddLineBox
                            data={component}
                            key={component.id}
                            editCoordinate={coordinate}
                            onDelete={this.handleDeleteCurrentLineComponent.bind(this)}
                            onEditLine={this.handleEditCurrentLineStyle.bind(this)}
                            onChange={this.handleGetEditLineStyleData.bind(this)}
                        />
                    );
                    addLineHtml.push(lineHtml);
                }
            });
        }
        return (
            <div className="v-relative-container">
                <ul className="v-station-report-tools">
                    <li>{lang.name}</li>
                    <li>
                        <Input value={reportName} onChange={this.handleReportNameChange.bind(this)} />
                    </li>
                    <li className="v-toolbar">
                        <Button onClick={this.handleAddFixtureClick.bind(this)}>{lang.addStation}</Button>
                        <Button className="v-position-relative">
                            {lang.addImg}
                            <input type="file" className="v-update-file-input" onChange={this.handleAddImgClick.bind(this)} />
                        </Button>
                        <Button onClick={this.handleAddLineClick.bind(this)}>{lang.addLine}</Button>
                        <Button onClick={this.handleAddNoteClick.bind(this)}>{lang.addNote}</Button>
                        <Button onClick={this.handleSaveStationChartSettingClick.bind(this)}>{lang.save}</Button>
                    </li>
                </ul>
                <SettingFixtureNameModal
                    stationId={stationId}
                    visible={settingFixtureModalVisible}
                    onShowModal={this.handleShowOrHideFixtureModal.bind(this)}
                    onChange={this.handleGetFixture.bind(this)}
                />
                <div
                    className="v-station-report-canvas"
                    onDragOver={this.handleDragOver.bind(this)}
                    onMouseDown={this.handleSvgMouseDownClick.bind(this)}
                    onMouseMove={this.handleSvgMouseMoveClick.bind(this)}
                    onMouseUp={this.handleSvgMouseUpClick.bind(this)}
                >
                    {addImgHtml}
                    {addNoteHtml}
                    {addFixtureHtml}
                    {addLineHtml}
                </div>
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
        const { stationReportId } = this.props.params;
        if (stationReportId) {
            this.getFixtureReportData(stationReportId);
        }
        const { repositories, listRepositories } = this.props;
        if (!repositories || !repositories.length) {
            listRepositories();
        }
    }

    componentWillReceiveProps(nextProps) {
        const { stationReportId } = nextProps.params;
        let isUpdate = stationReportId != this.props.params.stationReportId;
        if (isUpdate) {
            if (stationReportId) {
                this.getFixtureReportData(stationReportId);
            } else {
                this.setState({
                    components: [],
                });
            }
        }
    }

    componentWillUnmount() {
        this.isMountedFlag = false;
    }

    getFixtureReportData(id) {
        getReportById(id)
            .then(({ request, body }) => {
                if (this.isMountedFlag) {
                    this.initEditStationChartBox(body.report);
                }
            })
            .catch((err) => {
                this.props.setError(err);
            });
    }

    initEditStationChartBox(data) {
        let newComponents = [],
            reportName = '';
        if (data) {
            let components = data.detail.components;
            reportName = data.name;
            components.forEach((item) => {
                if (item.componentType == 'FixtureStatusInfo') {
                    let fixtureObj = item.componentConfig;
                    let styleObj = {
                        id: item.id,
                        componentType: 'FixtureStatusInfo',
                        left: item.left,
                        top: item.top,
                        width: item.width,
                        height: item.height,
                        fixtureCode: fixtureObj.fixtureCode,
                        fixtureId: fixtureObj.fixtureId,
                        stationId: fixtureObj.stationId,
                    };
                    newComponents.push(styleObj);
                } else if (item.componentType == 'PartPicture') {
                    const imgStyle = {
                        id: item.id,
                        componentType: 'PartPicture',
                        imageData: item.componentConfig.imageData,
                        left: item.left,
                        top: item.top,
                        width: item.width,
                        height: item.height,
                    };
                    newComponents.push(imgStyle);
                } else if (item.componentType == 'Line') {
                    let lineData = item.componentConfig;
                    const lineStyle = {
                        id: item.id,
                        componentType: 'Line',
                        beginX: lineData.beginX,
                        beginY: lineData.beginY,
                        endX: lineData.endX,
                        endY: lineData.endY,
                        width: lineData.width,
                        r: lineData.r,
                        g: lineData.g,
                        b: lineData.b,
                        a: lineData.a,
                        dashStyle: lineData.dashStyle || 0,
                    };
                    newComponents.push(lineStyle);
                } else if (item.componentType == 'Note') {
                    const config = item.componentConfig;
                    const noteStyle = {
                        id: item.id,
                        componentType: 'Note',
                        text: config.text,
                        fontSize: config.fontSize || 0,
                        fontStyle: config.fontStyle || 0,
                        left: item.left,
                        top: item.top,
                        width: item.width,
                        height: item.height,
                        r: config.r,
                        g: config.g,
                        b: config.b,
                        a: config.a,
                    };
                    if (config.fontName) {
                        noteStyle.fontName = config.fontName;
                    }
                    newComponents.push(noteStyle);
                }
            });
        }
        this.setState({
            reportName: reportName,
            lineZIndex: 1,
            components: newComponents,
        });
    }

    handleAddFixtureClick() {
        this.setState({
            settingFixtureModalVisible: true,
        });
    }

    editSelectedComponent(data, selectedId) {
        const { components } = this.state;
        const newComponents = [].concat(components);
        if (newComponents && newComponents.length) {
            newComponents.forEach((component, index) => {
                if (component.id == selectedId) {
                    newComponents[index] = data;
                }
            });
        }
        this.setState({
            components: newComponents,
        });
    }

    deleteSelectedComponent(selectedId) {
        const { components } = this.state;
        const newComponents = [].concat(components);
        if (newComponents && newComponents.length) {
            newComponents.forEach((component, index) => {
                if (component.id == selectedId) {
                    newComponents.splice(index, 1);
                }
            });
        }
        this.setState({
            selectedComponentId: null,
            components: newComponents,
        });
    }

    handleGetEditedFixtureStyleData(style, selected) {
        this.editSelectedComponent(style, selected);
    }

    handleDeleteCurrentFixtureComponent(selectedId) {
        this.deleteSelectedComponent(selectedId);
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

    handleEditCurrentImgStyle(selectedId, isEdit) {
        this.editFlag = isEdit;
        this.setState({
            selectedComponentId: selectedId,
        });
    }

    handleDeleteCurrentImgComponent(selectedId) {
        this.deleteSelectedComponent(selectedId);
    }

    handleGetEditedImgStyleData(style, selected) {
        this.editSelectedComponent(style, selected);
    }

    settingImgArgument(imgData) {
        const { components } = this.state;
        const list = [].concat(components);
        const newData = {
            left: 0,
            id: uuid.v1(),
            componentType: 'PartPicture',
            top: 0,
            width: 200,
            height: 200,
            imageData: imgData,
        };
        list.push(newData);
        this.setState({
            components: list,
        });
    }

    handleAddLineClick() {
        this.setState({
            editLine: true,
        });
    }

    handleDeleteCurrentLineComponent(selectedId) {
        this.deleteSelectedComponent(selectedId);
    }

    handleGetEditLineStyleData(style, selected) {
        this.editSelectedComponent(style, selected);
    }

    handleEditCurrentLineStyle(selectedId, isEdit, movePointIndex) {
        this.editLineFlag = isEdit;
        this.setState({
            selectedComponentId: selectedId,
            lineEditDivIndex: movePointIndex,
        });
    }

    handleAddNoteClick() {
        const { components } = this.state;
        const list = [].concat(components);
        const newData = {
            id: uuid.v1(),
            componentType: 'Note',
            left: 0,
            top: 0,
            width: 180,
            height: 200,
            text: '',
            fontSize: 0,
            fontStyle: 0,
            r: 0,
            g: 0,
            b: 0,
            a: 1,
        };
        list.push(newData);
        this.setState({
            components: list,
        });
    }

    handleEditCurrentNoteStyle(selectedId, isEdit) {
        this.editFlag = isEdit;
        this.setState({
            selectedComponentId: selectedId,
        });
    }

    handleDeleteCurrentNoteComponent(selectedId) {
        this.deleteSelectedComponent(selectedId);
    }

    handleGetEditedNoteStyleData(style, selected) {
        this.editSelectedComponent(style, selected);
    }

    handleSaveStationChartSettingClick() {
        if (!this.isSaveStationChartFinishedFlag) {
            return;
        }
        const { lang, listStationsReportsRequest } = this.props;
        const { stationId, stationReportId } = this.props.params;
        const { reportName } = this.state;
        if (stationId) {
            const components = this.trimWillSaveStationChartData();
            const options = {
                category: 'StationFixturesReport',
                detail: { components },
                name: reportName,
                targetId: stationId,
                targetType: 'station',
            };

            if (!reportName) {
                message.error(lang.noSettingName);
                return;
            }
            this.isSaveStationChartFinishedFlag = false;
            if (!stationReportId) {
                createReport({ report: options })
                    .then(({ request, body }) => {
                        if (this.isMountedFlag) {
                            this.isSaveStationChartFinishedFlag = true;
                            message.success(lang.addSuccessfully);
                            const report = body.report;
                            if (report) {
                                const url = `/stations/${stationId}/stationFixturesReport/${report.id}`;
                                this.context.router.push(url);
                            }
                        }
                    })
                    .then(() => {
                        const options = {
                            targetType: 'station',
                            targetId: stationId,
                            category: 'StationFixturesReport',
                        };
                        listStationsReportsRequest && listStationsReportsRequest(options);
                    })
                    .catch((err) => {
                        this.isSaveStationChartFinishedFlag = true;
                        this.props.setError(err);
                    });
            } else {
                options.id = stationReportId;
                updateReport({ report: options, reportId: stationReportId })
                    .then(({ request, body }) => {
                        if (this.isMountedFlag) {
                            this.isSaveStationChartFinishedFlag = true;
                            message.success(lang.editSuccessfully);
                            const url = `/stations/${stationId}/stationFixturesReport/${stationReportId}`;
                            this.context.router.push(url);
                        }
                    })
                    .catch((err) => {
                        this.isSaveStationChartFinishedFlag = true;
                        this.props.setError(err);
                    });
            }
        }
    }

    trimWillSaveStationChartData() {
        const { stationId } = this.props.params;
        const { components } = this.state;
        let newComponents = [];
        if (components && components.length) {
            components.forEach((component) => {
                if (component.componentType == 'PartPicture') {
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
                    newComponents.push(imgObj);
                } else if (component.componentType == 'FixtureStatusInfo') {
                    let chartObj = {
                        componentConfig: {
                            fixtureCode: component.fixtureCode,
                            fixtureId: component.fixtureId,
                            stationId: stationId,
                        },
                        componentType: 'FixtureStatusInfo',
                        id: component.id,
                        left: component.left,
                        top: component.top,
                        height: component.height,
                        width: component.width,
                        zIndex: 0,
                    };
                    newComponents.push(chartObj);
                } else if (component.componentType == 'Line') {
                    const lineLeft = component.endX > component.beginX ? component.beginX - 10 : component.endX - 10;
                    const lineTop = component.endY > component.beginY ? component.beginY - 10 : component.endY - 10;
                    const lineWidth = Math.abs(component.endX - component.beginX) + 20;
                    const lineHeight = Math.abs(component.endY - component.beginY) + 20;
                    let lineObj = {
                        componentConfig: {
                            beginX: component.beginX,
                            beginY: component.beginY,
                            endX: component.endX,
                            endY: component.endY,
                            a: 1,
                            b: component.b,
                            g: component.g,
                            r: component.r,
                            width: component.width,
                            dashStyle: component.dashStyle || 0,
                        },
                        componentType: 'Line',
                        id: component.id,
                        left: lineLeft,
                        top: lineTop,
                        height: lineHeight,
                        width: lineWidth,
                        zIndex: 0,
                    };
                    newComponents.push(lineObj);
                } else if (component.componentType == 'Note') {
                    let noteObj = {
                        componentConfig: {
                            a: 1,
                            b: component.b || 0,
                            fontFamily: component.fontFamily || 'normal',
                            fontSize: component.fontSize || 0,
                            fontStyle: component.fontStyle || 0,
                            g: component.g || 0,
                            r: component.r || 0,
                            text: component.text,
                        },
                        componentType: 'Note',
                        id: component.id,
                        left: component.left,
                        top: component.top,
                        height: component.height,
                        width: component.width,
                        zIndex: 0,
                    };
                    newComponents.push(noteObj);
                }
            });
        }
        return newComponents;
    }

    handleReportNameChange(e) {
        this.setState({
            reportName: e.target.value,
        });
    }

    handleShowOrHideFixtureModal(visible) {
        this.setState({
            settingFixtureModalVisible: visible,
        });
    }

    handleGetFixture(obj) {
        const { components } = this.state;
        const list = [].concat(components);
        if (obj.fixtureCode) {
            let fixtureObj = {
                id: uuid.v1(),
                componentType: 'FixtureStatusInfo',
                top: 0,
                left: 0,
                width: 240,
                height: 105,
                fixtureCode: obj.fixtureCode,
                fixtureId: obj.fixtureId,
                stationCode: obj.stationCode,
            };
            list.push(fixtureObj);
            this.setState({
                components: list,
            });
        }
    }

    handleDragOver(e) {
        e = e || window.event;
        e.preventDefault();
        return true;
    }

    handleSvgMouseDownClick(e) {
        e = e || window.event;
        const { editLine, components } = this.state;
        const { x, y } = this.stationChartBoxCoordinate || {};
        let newComponents = [].concat(components);
        if (editLine) {
            this.drawLineFlag = true;
            const lineFrom = {
                id: uuid.v1(),
                componentType: 'Line',
                beginX: e.pageX - x,
                beginY: e.pageY - y,
                width: 2,
                r: 0,
                g: 0,
                b: 0,
                dashStyle: 0,
            };
            newComponents.push(lineFrom);
            this.setState({
                components: newComponents,
                lineZIndex: 1,
            });
        }
    }

    editDrawLine(point) {
        const { components, selectedComponentId, lineEditDivIndex } = this.state;
        let list = [].concat(components);
        if (list && list.length) {
            list.forEach((item, index) => {
                if (item.id == selectedComponentId && item.componentType == 'Line') {
                    const lineObj = Object.assign({}, item);
                    if (lineEditDivIndex == 1) {
                        lineObj.beginX = point.left;
                        lineObj.beginY = point.top;
                    } else if (lineEditDivIndex == 2) {
                        lineObj.endX = point.left;
                        lineObj.endY = point.top;
                    }
                    list[index] = lineObj;
                }
            });
        }
        this.setState({
            components: list,
        });
    }

    handleSvgMouseMoveClick(e) {
        e = e || window.event;
        const { x, y } = this.stationChartBoxCoordinate || {};
        if (this.editFlag) {
            this.setState({
                editCoordinate: {
                    x: e.pageX,
                    y: e.pageY,
                },
            });
        }
        if (this.editLineFlag) {
            let linePoint = {
                top: e.pageY - y,
                left: e.pageX - x,
            };
            this.editDrawLine(linePoint);
        }
        if (this.drawLineFlag) {
            const { components } = this.state;
            let newComponents = [].concat(components);
            const newLineObj = newComponents[newComponents.length - 1];
            const lineObj = Object.assign({}, newLineObj);
            lineObj.endX = e.pageX - x;
            lineObj.endY = e.pageY - y;
            newComponents[newComponents.length - 1] = lineObj;
            this.setState({
                components: newComponents,
            });
        }
    }

    handleSvgMouseUpClick(e) {
        this.drawLineFlag = false;
        this.editFlag = false;
        this.editLineFlag = false;
        this.setState({
            editLine: false,
            lineEditDivIndex: null,
            lineZIndex: 1,
        });
    }
}

EditStationChartPage.contextTypes = {
    router: PropTypes.object.isRequired,
};

export default reduxUtility.connectComponent({
    component: EditStationChartPage,
    stateProps: ['lang', 'appState', 'stationsReports', 'repositories'],
    actionProps: ['setError', 'listStationsReportsRequest', 'listRepositories'],
});
