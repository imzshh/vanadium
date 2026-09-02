/**
 * Created by benyue.liu on 2017/5/10.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as objectUtility from '../../utilities/objectUtility';
import PartSizeQualificationRateChart from './PartSizeQualificationRateChart';
import { getPartSizeQualificationRateChartConfig } from './PartSizeQualificationRateControlConfig';

class PartSizeQualificationRateControl extends Component {
    render() {
        const { component, selected, componentState, dataSource, isMoving, isZoom, lang, parts, projects, plants, dataSourceNames } = this.props;
        const formConfig = getPartSizeQualificationRateChartConfig(lang);
        const {
            top,
            left,
            width,
            height,
            showFormatter,
            countBy,
            isTrendSelected,
            isSpecSelected,
            isRejectSelected,
            partId,
            regionId,
            chartTitle,
            isUndeterminedSelected,
            timeFrom,
            timeTo,
            codes,
            limit,
            DataSourceName,
            borderColor,
            borderWidth,
            borderType,
        } = objectUtility.integratedReportComponentData(this.props, formConfig);
        const params = { countBy, isTrendSelected, isSpecSelected, isRejectSelected, partId, regionId, isUndeterminedSelected, timeFrom, timeTo, codes, limit };
        const config = { width, height, showFormatter, borderColor, borderWidth, borderType, DataSourceName };

        let modelId = '';
        let regionIdOfPart = '';
        let title = '';
        let qualificationRateData = null;
        let dataStatus = null;
        if (dataSourceNames && DataSourceName && dataSourceNames.indexOf(DataSourceName) == -1) {
            dataStatus = 600;
        }

        dataSource &&
            dataSource.forEach((item) => {
                const { data, name, status, id } = item;
                if (DataSourceName) {
                    if (name == DataSourceName) {
                        modelId = item.params && item.params.partId;
                        regionIdOfPart = item.params && item.params.regionId;
                        dataStatus = status;
                        qualificationRateData = data || [];
                    }
                } else {
                    if (component.id == id) {
                        modelId = partId;
                        regionIdOfPart = regionId;
                        qualificationRateData = data;
                        dataStatus = status;
                    }
                }
            });

        if (modelId) {
            const part = parts && parts.find((item) => item.get('id') == modelId);
            if (part) {
                const project = projects.find((item) => item.get('id') == part.get('projectId'));
                const plant = plants.find((item) => item.get('id') == part.get('plantId'));
                title = `${project.get('code')} ${part.get('name')} 常规尺寸/功能尺寸合格率_${plant.get('name')}\nPMP/FM PassRate Chart of ${project.get(
                    'code',
                )} ${part.get('name')}_${plant.get('code')}`;
            }
        }

        if (componentState == 'archived') {
            return (
                <PartSizeQualificationRateChart
                    componentState={componentState}
                    componentId={component.id}
                    params={params}
                    chartConfig={config}
                    dataStatus={dataStatus}
                    dataSource={qualificationRateData}
                    title={chartTitle || title}
                    onDataRequest={this.handleListenFMPassOfRateDataRequest.bind(this)}
                    onLoaded={this.handleListenChartMounted.bind(this)}
                />
            );
        }

        const defaultStyle = {
            position: 'absolute',
            top,
            left,
            width,
            height,
        };

        if (componentState == 'export') {
            return (
                <div style={defaultStyle}>
                    <PartSizeQualificationRateChart
                        componentState={componentState}
                        componentId={component.id}
                        params={params}
                        chartConfig={config}
                        dataStatus={dataStatus}
                        dataSource={qualificationRateData}
                        title={chartTitle || title}
                        onDataRequest={this.handleListenFMPassOfRateDataRequest.bind(this)}
                        onLoaded={this.handleListenChartMounted.bind(this)}
                    />
                </div>
            );
        }

        const zoomClassName = isZoom ? '' : 'v-hide-div';
        let className = componentState != 'view' && 'v-normal-border v-cursor-move';
        if (selected) {
            className = 'v-primary-border';
        }

        return (
            <div className={className} style={defaultStyle}>
                <div
                    className="v-report-chart"
                    onMouseDown={this.handleMovePartSizeQualificationRateChart.bind(this)}
                    onClick={this.handleSelectPartSizeQualificationRateChart.bind(this)}
                >
                    <PartSizeQualificationRateChart
                        componentState={componentState}
                        params={params}
                        chartConfig={config}
                        dataStatus={dataStatus}
                        isMoving={isMoving}
                        dataSource={qualificationRateData}
                        title={chartTitle || title}
                        onChange={this.handleTextChange.bind(this)}
                        onFocus={this.handleListenFocus.bind(this)}
                        onBlur={this.handleListenBlur.bind(this)}
                        onDataRequest={this.handleListenFMPassOfRateDataRequest.bind(this)}
                    />
                </div>
                <div className={zoomClassName}>
                    <div
                        className="v-zoom-nw-resize v-report-zoom-pointer"
                        onMouseDown={(e) => this.handleZoomPartSizePassRateComponent(e, 'nw', defaultStyle)}
                    ></div>
                    <div
                        className="v-zoom-n-resize v-report-zoom-pointer"
                        onMouseDown={(e) => this.handleZoomPartSizePassRateComponent(e, 'n', defaultStyle)}
                    ></div>
                    <div
                        className="v-zoom-ne-resize v-report-zoom-pointer"
                        onMouseDown={(e) => this.handleZoomPartSizePassRateComponent(e, 'ne', defaultStyle)}
                    ></div>
                    <div
                        className="v-zoom-w-resize v-report-zoom-pointer"
                        onMouseDown={(e) => this.handleZoomPartSizePassRateComponent(e, 'w', defaultStyle)}
                    ></div>
                    <div
                        className="v-zoom-e-resize v-report-zoom-pointer"
                        onMouseDown={(e) => this.handleZoomPartSizePassRateComponent(e, 'e', defaultStyle)}
                    ></div>
                    <div
                        className="v-zoom-sw-resize v-report-zoom-pointer"
                        onMouseDown={(e) => this.handleZoomPartSizePassRateComponent(e, 'sw', defaultStyle)}
                    ></div>
                    <div
                        className="v-zoom-s-resize v-report-zoom-pointer"
                        onMouseDown={(e) => this.handleZoomPartSizePassRateComponent(e, 's', defaultStyle)}
                    ></div>
                    <div
                        className="v-zoom-se-resize v-report-zoom-pointer"
                        onMouseDown={(e) => this.handleZoomPartSizePassRateComponent(e, 'se', defaultStyle)}
                    ></div>
                </div>
            </div>
        );
    }

    shouldComponentUpdate(nextProps, nextState) {
        const { componentState, component, lang, dataSource, selected, isUpdate } = this.props;
        if (!componentState || componentState == 'edit') {
            return (
                selected != nextProps.selected ||
                lang != nextProps.lang ||
                dataSource != nextProps.dataSource ||
                nextProps.isMoving ||
                nextProps.isZoom ||
                isUpdate != nextProps.isUpdate ||
                !objectUtility.isEqualAttributeObj(nextProps.component.attributes, component.attributes)
            );
        } else {
            return true;
        }
    }

    handleListenChartMounted() {
        const { onComponentLoaded } = this.props;
        onComponentLoaded && onComponentLoaded();
    }

    handleListenFMPassOfRateDataRequest(data, status) {
        const { component, onComponentData } = this.props;
        const { id } = component || {};
        onComponentData && onComponentData({ id, status, data });
    }

    handleListenFocus(e) {
        this.isInputState = true;
        const { onInputFocus } = this.props;
        onInputFocus && onInputFocus(e);
    }

    handleListenBlur(e) {
        this.isInputState = false;
        const { onInputBlur } = this.props;
        onInputBlur && onInputBlur(e);
    }

    handleTextChange(value) {
        const { component, onChange, index } = this.props;
        const { attributes } = component || {};
        let attributesJson = attributes && Object.assign({}, attributes);
        if (attributesJson.chartTitle) {
            attributesJson.chartTitle.value = value;
        } else {
            attributesJson.chartTitle = { value };
        }
        const currentComponent = Object.assign({}, component, { attributes: attributesJson });
        onChange && onChange(currentComponent, index);
    }

    handleMovePartSizeQualificationRateChart(e) {
        if (this.isInputState) {
            return;
        }
        const { onMove, component, index } = this.props;
        onMove && onMove(e, component, index);
    }

    handleSelectPartSizeQualificationRateChart(e) {
        if (this.isInputState) {
            return;
        }
        const { onSelect, component, index } = this.props;
        onSelect && onSelect(e, component, index);
    }

    handleZoomPartSizePassRateComponent(e, type, style) {
        e = e || window.event;
        e.stopPropagation();
        const { onZoom } = this.props;
        onZoom && onZoom(e, type, style);
    }
}

export default reduxUtility.connectComponent({
    component: PartSizeQualificationRateControl,
    stateProps: ['lang', 'parts', 'projects', 'plants'],
    actionProps: [],
});
