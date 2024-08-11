/**
 * Created by benyue.liu on 2016/9/8.
 */
import React, { Component } from 'react';
import PropTypes from 'prop-types';
import uuid from 'node-uuid';
import * as reduxUtility from '../utilities/reduxUtility';
import * as uploadUtility from '../utilities/uploadUtility';

import AddImgBox from '../components/AddImgBox';
import AddNoteBox from '../components/AddNoteBox';
import AddLineBox from '../components/AddLineBox';
import AddPointsBox from '../components/AddPointsBox';
import SelectPointsForm from '../components/SelectPointsForm';
import { Button, Input, message } from 'antd';

import { createReport, updateReport, getReportById } from '../apis/reportApi.js';

class EditStationChartPage extends Component {
    constructor(props) {
        super(props);
        this.state = {
            pointsModalVisible: false,
            reportName: '',
            selectedComponentId: null,
            components: [],
            editLine: false,
            editCoordinate: null,
        };
        this.isSavePointChartFinishedFlag = true;
        this.pointChartBoxCoordinate = {
            y: 130,
            x: 220,
        };
    }

    render() {
        const { lang } = this.props;
        const { partId } = this.props.params;
        const { reportName, editLine, pointsModalVisible, components, editCoordinate, selectedComponentId } = this.state;
        let addImgHtml = [],
            addNoteHtml = [],
            addPointsHtml = [],
            addLineHtml = [];
        if (components && components.length) {
            components.forEach((component) => {
                let coordinate = null;
                if (selectedComponentId == component.id) {
                    coordinate = editCoordinate;
                }
                if (component.componentType == 'PointStatusInfo') {
                    const name = this.getDimensionObj(component.pointId);
                    const pointHtml = (
                        <AddPointsBox
                            data={component}
                            key={component.id}
                            isDrag={!editLine}
                            name={name}
                            onChange={this.handleGetEditedPointStyleData.bind(this)}
                            onDelete={this.handleDeleteCurrentPointComponent.bind(this)}
                        />
                    );
                    addPointsHtml.push(pointHtml);
                } else if (component.componentType == 'PartPicture') {
                    const imgHtml = (
                        <AddImgBox
                            data={component}
                            key={component.id}
                            init={this.pointChartBoxCoordinate}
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
                            init={this.pointChartBoxCoordinate}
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
        const fileStyle = {
            position: 'absolute',
            top: 0,
            zIndex: 10,
            left: 0,
            height: '28px',
            width: '80px',
            opacity: 0,
        };
        const addImgDiv = {
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: '28px',
            lineHeight: '28px',
        };
        const addImgBtn = {
            position: 'relative',
            top: '4px',
            left: 0,
            width: '80px',
            height: '28px',
        };
        return (
            <div>
                <div className="v-pointchart-content-top-tool">
                    <ul className="v-report-name-ul">
                        <li>{lang.name}</li>
                        <li>
                            <Input value={reportName} onChange={this.handleReportNameChange.bind(this)} />
                        </li>
                        <li className="v-toolbar">
                            <Button onClick={this.handleAddPointClick.bind(this)}>{lang.addPoints}</Button>
                            <Button style={addImgBtn}>
                                <input type="file" style={fileStyle} onChange={this.handleAddImgClick.bind(this)} />
                                <div style={addImgDiv}>{lang.addImg}</div>
                            </Button>
                            <Button onClick={this.handleAddLineClick.bind(this)}>{lang.addLine}</Button>
                            <Button onClick={this.handleAddNoteClick.bind(this)}>{lang.addNote}</Button>
                            <Button onClick={this.handleSaveStationChartSettingClick.bind(this)}>{lang.save}</Button>
                        </li>
                    </ul>
                    <SelectPointsForm
                        visible={pointsModalVisible}
                        onCancel={this.handleShowOrHideDimensionModal.bind(this)}
                        partId={partId}
                        onSelect={this.handleSelectedDimensions.bind(this)}
                    />
                </div>
                <div
                    id="point_chart"
                    className="v-pointchart-content-chart"
                    onDragOver={this.handleDragOver.bind(this)}
                    onMouseDown={this.handleSvgMouseDownClick.bind(this)}
                    onMouseMove={this.handleSvgMouseMoveClick.bind(this)}
                    onMouseUp={this.handleSvgMouseUpClick.bind(this)}
                >
                    {addImgHtml}
                    {addNoteHtml}
                    {addPointsHtml}
                    {addLineHtml}
                </div>
            </div>
        );
    }

    componentDidMount() {
        this.isMountedFlag = true;
        const $div = document.getElementById('point_chart');
        this.pointChartBoxCoordinate = {
            y: $div.offsetTop,
            x: $div.offsetLeft,
        };
        const { reportId } = this.props.params;
        if (reportId) {
            this.getPointsChartDataRequest(reportId);
        }
        this.initDimensionsList(this.props);
        const { repositories, listRepositories } = this.props;
        if (!repositories || !repositories.length) {
            listRepositories();
        }
    }

    componentWillReceiveProps(nextProps) {
        const { reportId, partId } = nextProps.params;
        let isUpdate = reportId != this.props.params.reportId;
        if (isUpdate) {
            if (reportId) {
                this.getPointsChartDataRequest(reportId);
            } else {
                this.setState({
                    components: [],
                });
            }
        }
        if (partId != this.props.params.partId) {
            this.initDimensionsList(nextProps);
        }
    }

    componentWillUnmount() {
        this.isMountedFlag = false;
    }

    initDimensionsList(nowProps) {
        const { partGroups, parts } = nowProps;
        const { getModelDetailRequest, listPartsRequest } = this.props;
        const { partId } = nowProps.params;
        if (parts) {
            if (partId) {
                const model = parts.getById(partId);
                if (model) {
                    const dimensions = model.get('dimensions');
                    if (!dimensions) {
                        getModelDetailRequest({ modelId: partId });
                    }
                }
            }
        } else {
            listPartsRequest();
        }
    }

    getDimensionObj(id) {
        const { parts } = this.props;
        const { partId } = this.props.params;
        let dimensionName = '',
            dimensions = null;
        if (partId) {
            const model = parts.getById(partId);
            if (model) {
                dimensions = model.get('dimensions');
            }
        }
        if (dimensions) {
            dimensions.forEach((dimension) => {
                if (dimension.get('id') == id) {
                    dimensionName = dimension.get('code');
                }
            });
        }
        return dimensionName;
    }

    getPointsChartDataRequest(reportId) {
        getReportById(reportId)
            .then(({ request, body }) => {
                if (this.isMountedFlag) {
                    this.initEditPointChartBox(body.report);
                }
            })
            .catch((err) => {
                this.props.setError(err);
            });
    }

    initEditPointChartBox(data) {
        let newComponents = [],
            reportName = '';
        if (data) {
            let components = data.detail.components;
            reportName = data.name;
            components.forEach((item) => {
                if (item.componentType == 'PointStatusInfo') {
                    let pointObj = item.componentConfig;
                    let styleObj = {
                        componentType: 'PointStatusInfo',
                        id: item.id,
                        left: item.left,
                        top: item.top,
                        width: item.width,
                        height: item.height,
                        pointId: pointObj.pointId,
                        statisticsParams: pointObj.statisticsParams,
                    };
                    newComponents.push(styleObj);
                } else if (item.componentType == 'PartPicture') {
                    const imgStyle = {
                        componentType: 'PartPicture',
                        id: item.id,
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
                        componentType: 'Line',
                        id: item.id,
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
                        componentType: 'Note',
                        id: item.id,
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

    handleAddPointClick() {
        this.setState({
            pointsModalVisible: true,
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

    handleGetEditedPointStyleData(style, index) {
        this.editSelectedComponent(style, index);
    }

    handleDeleteCurrentPointComponent(index) {
        this.deleteSelectedComponent(index);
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

    handleDeleteCurrentImgComponent(index) {
        this.deleteSelectedComponent(index);
    }

    handleGetEditedImgStyleData(style, index) {
        this.editSelectedComponent(style, index);
    }

    settingImgArgument(imgData) {
        const { components } = this.state;
        const list = [].concat(components);
        const newData = {
            componentType: 'PartPicture',
            id: uuid.v1(),
            left: 0,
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

    handleDeleteCurrentLineComponent(index) {
        this.deleteSelectedComponent(index);
    }

    handleGetEditLineStyleData(style, index) {
        this.editSelectedComponent(style, index);
    }

    handleEditCurrentLineStyle(index, isEdit, movePointIndex) {
        this.editLineFlag = isEdit;
        this.setState({
            selectedComponentId: index,
            lineEditDivIndex: movePointIndex,
        });
    }

    handleAddNoteClick() {
        const { components } = this.state;
        const list = [].concat(components);
        const newData = {
            componentType: 'Note',
            id: uuid.v1(),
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

    handleEditCurrentNoteStyle(index, isEdit) {
        this.editFlag = isEdit;
        this.setState({
            selectedComponentId: index,
        });
    }

    handleDeleteCurrentNoteComponent(index) {
        this.deleteSelectedComponent(index);
    }

    handleGetEditedNoteStyleData(style, index) {
        this.editSelectedComponent(style, index);
    }

    handleSaveStationChartSettingClick() {
        if (!this.isSavePointChartFinishedFlag) {
            return;
        }
        const { lang, listDimensionsReportsRequest } = this.props;
        const { partId, reportId } = this.props.params;
        const { reportName } = this.state;
        if (partId) {
            const components = this.trimWillSavePointChartData();
            const options = {
                category: 'ProductStatusReport',
                detail: { components },
                name: reportName,
                targetId: partId,
                targetType: 'part',
            };
            if (!reportName) {
                message.error(lang.noSettingName);
                return;
            }
            this.isSavePointChartFinishedFlag = false;
            if (!reportId) {
                createReport({ report: options })
                    .then(({ request, body }) => {
                        if (this.isMountedFlag) {
                            this.isSavePointChartFinishedFlag = true;
                            message.success(lang.addSuccessfully);
                            const report = body.report;
                            if (report) {
                                const url = this.getUrl() + `/pointChart/${report.id}`;
                                this.context.router.push(url);
                            }
                        }
                    })
                    .then(() => {
                        const options = {
                            targetType: 'part',
                            targetId: partId,
                            category: 'ProductStatusReport',
                        };
                        listDimensionsReportsRequest && listDimensionsReportsRequest(options);
                    })
                    .catch((err) => {
                        if (this.isMountedFlag) {
                            this.isSavePointChartFinishedFlag = true;
                            this.props.setError(err);
                        }
                    });
            } else {
                options.id = reportId;
                updateReport({ report: options, reportId: reportId })
                    .then(({ request, body }) => {
                        if (this.isMountedFlag) {
                            this.isSavePointChartFinishedFlag = true;
                            message.success(lang.editSuccessfully);
                            const url = this.getUrl() + `/pointChart/${reportId}`;
                            this.context.router.push(url);
                        }
                    })
                    .catch((err) => {
                        if (this.isMountedFlag) {
                            this.isSavePointChartFinishedFlag = true;
                            this.props.setError(err);
                        }
                    });
            }
        }
    }

    getUrl() {
        const { partId, regionId } = this.props.params;
        let url = '/parts';
        if (partId) {
            url = url + `/${partId}`;
        }
        if (regionId) {
            url = `/parts/${partId}/regions/${regionId}`;
        }
        return url;
    }

    trimWillSavePointChartData() {
        const { components } = this.state;
        let newComponents = [];
        if (components && components) {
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
                } else if (component.componentType == 'PointStatusInfo') {
                    let pointObj = {
                        componentConfig: {
                            pointId: component.pointId,
                            statisticsParams: component.statisticsParams || ['CP', 'sixSigma', 'LST', 'ACC'],
                        },
                        componentType: 'PointStatusInfo',
                        id: component.id,
                        left: component.left,
                        top: component.top,
                        height: component.height,
                        width: component.width,
                        zIndex: 0,
                    };
                    newComponents.push(pointObj);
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

    handleShowOrHideDimensionModal() {
        this.setState({
            pointsModalVisible: false,
        });
    }

    handleSelectedDimensions(points) {
        const { components } = this.state;
        const list = [].concat(components);
        if (points && points.length) {
            points.forEach((point) => {
                let isAddPointFlag = true;
                components.forEach((item) => {
                    if (item.pointId == point) {
                        isAddPointFlag = false;
                    }
                });
                if (isAddPointFlag) {
                    let pointObj = {
                        componentType: 'PointStatusInfo',
                        id: uuid.v1(),
                        top: 0,
                        left: 0,
                        width: 180,
                        height: 200,
                        pointId: point,
                        statisticsParams: ['CP', 'sixSigma', 'LST', 'ACC'],
                    };
                    list.push(pointObj);
                }
            });
            this.setState({
                pointsModalVisible: false,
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
        const { x, y } = this.pointChartBoxCoordinate || {};
        const { editLine, components } = this.state;
        let newLineCoordinate = [].concat(components);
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
            newLineCoordinate.push(lineFrom);
            this.setState({
                components: newLineCoordinate,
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
        const { x, y } = this.pointChartBoxCoordinate || {};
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
    stateProps: ['lang', 'partGroups', 'parts', 'dimensionsReports', 'repositories'],
    actionProps: ['setError', 'getModelDetailRequest', 'listPartsRequest', 'listDimensionsReportsRequest', 'listRepositories'],
});
