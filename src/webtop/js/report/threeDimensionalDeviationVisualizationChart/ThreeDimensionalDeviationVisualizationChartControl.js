/**
 * Created by benyue.liu on 2017/7/21.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as objectUtility from '../../utilities/objectUtility';
import * as webtopUtility from '../../utilities/webtopUtility';

import FontAwesome from 'FontAwesome';
import ThreeDimensionalDeviationVisualizationChart from './ThreeDimensionalDeviationVisualizationChart';
import { getThreeDimensionalDeviationVisualizationChartConfig } from './ThreeDimensionalDeviationVisualizationChartConfig';

class ThreeDimensionalDeviationVisualizationChartControl extends Component {
    constructor(props) {
        super(props);
        this.state = {
            isEditSetting: false,
            legendData: null,
        };
    }

    render() {
        const { selected, componentState, component, dataSource, isMoving, isZoom, lang, dataSourceNames } = this.props;
        let { isEditSetting, legendData } = this.state;
        const formConfig = getThreeDimensionalDeviationVisualizationChartConfig(lang);
        const { top, left, width, height, DataSourceName, borderColor, borderType, theta, phi, cameraDistance, regionId } =
            objectUtility.integratedReportComponentData(this.props, formConfig);
        const chartParams = {};
        const chartConfig = { width, height, theta, phi, cameraDistance, regionId };
        const position = { top, left, width, height };

        if (componentState && componentState != 'edit') {
            isEditSetting = true;
        }

        if (dataSourceNames && DataSourceName && dataSourceNames.indexOf(DataSourceName) > -1) {
            chartParams.DataSourceName = DataSourceName;
        }

        let metricSet = null;
        let dataStatus = null;
        if (chartParams.DataSourceName) {
            dataSource &&
                dataSource.forEach((item) => {
                    const { data, name, status } = item;
                    if (DataSourceName == name) {
                        const { dimensions } = data || {};
                        metricSet = this.getAdjustedMetrics(dimensions, regionId);
                        dataStatus = status;
                    }
                });
        }

        if (componentState == 'archived') {
            return (
                <ThreeDimensionalDeviationVisualizationChart
                    componentState={componentState}
                    params={chartParams}
                    chartConfig={chartConfig}
                    dataSource={metricSet}
                    isMoving={isMoving}
                    selected={selected}
                    dataStatus={dataStatus}
                    isListenEvent={isEditSetting}
                    onCameraPosition={this.handleListenCameraPosition.bind(this)}
                    onLegend={this.handleSetLegend.bind(this)}
                    onLoaded={this.handleListenThreeModelDimensionChartMounted.bind(this)}
                />
            );
        }

        const defaultStyle = {
            position: 'absolute',
            top,
            left,
            width: width + 2,
            height: height + 2,
            border: `1px ${borderType} ${borderColor}`,
        };

        const zoomClassName = isZoom && !isEditSetting ? '' : 'v-hide-container';
        let className = componentState != 'view' && 'v-cursor-move';
        if (selected && !isEditSetting) {
            className = 'v-primary-border';
        }
        const editBtnStyle = isEditSetting ? 'v-three-dimensional-edit-btn v-primary-backgroundColor' : 'v-three-dimensional-edit-btn';
        const legendStyle = legendData ? 'v-three-dimensional-legend' : 'v-hide-container';

        const { levelOne = 0, levelTwo = 0, levelThree = 0, levelFour = 0, levelFive = 0, levelSix = 0 } = legendData || {};

        return (
            <div style={defaultStyle} className={className}>
                {componentState != 'export' && (
                    <div className={editBtnStyle} onClick={this.handleTriggerEdit.bind(this)}>
                        <FontAwesome type="edit" />
                    </div>
                )}
                <div
                    className="v-report-chart"
                    onMouseDown={this.handleMoveThreeModelDimensionChart.bind(this)}
                    onClick={this.handleSelectThreeModelDimensionChart.bind(this)}
                >
                    <ThreeDimensionalDeviationVisualizationChart
                        componentState={componentState}
                        params={chartParams}
                        chartConfig={chartConfig}
                        dataSource={metricSet}
                        isMoving={isMoving}
                        selected={selected}
                        dataStatus={dataStatus}
                        isListenEvent={isEditSetting}
                        onCameraPosition={this.handleListenCameraPosition.bind(this)}
                        onLegend={this.handleSetLegend.bind(this)}
                        onLoaded={this.handleListenThreeModelDimensionChartMounted.bind(this)}
                    />
                </div>
                <ul className={legendStyle}>
                    <li className="v-three-dimensional-legend-item">
                        <span className="v-mark-one"></span>
                        inTol : {levelOne}
                    </li>
                    <li className="v-three-dimensional-legend-item">
                        <span className="v-mark-two"></span>
                        0-0.5 : {levelTwo}
                    </li>
                    <li className="v-three-dimensional-legend-item">
                        <span className="v-mark-three"></span>
                        0.5-1 : {levelThree}
                    </li>
                    <li className="v-three-dimensional-legend-item">
                        <span className="v-mark-four"></span>
                        1-1.5 : {levelFour}
                    </li>
                    <li className="v-three-dimensional-legend-item">
                        <span className="v-mark-five"></span>
                        {` > 1 : ${levelFive}`}
                    </li>
                    {levelSix && (
                        <li className="v-three-dimensional-legend-item">
                            <span className="v-mark-six"></span>
                            {lang.others} : {levelSix}
                        </li>
                    )}
                </ul>
                <div className={zoomClassName}>
                    <div
                        className="v-zoom-nw-resize v-report-zoom-pointer"
                        onMouseDown={(e) => this.handleZoomThreeModelDimensionChart(e, 'nw', position)}
                    ></div>
                    <div className="v-zoom-n-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomThreeModelDimensionChart(e, 'n', position)}></div>
                    <div
                        className="v-zoom-ne-resize v-report-zoom-pointer"
                        onMouseDown={(e) => this.handleZoomThreeModelDimensionChart(e, 'ne', position)}
                    ></div>
                    <div className="v-zoom-w-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomThreeModelDimensionChart(e, 'w', position)}></div>
                    <div className="v-zoom-e-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomThreeModelDimensionChart(e, 'e', position)}></div>
                    <div
                        className="v-zoom-sw-resize v-report-zoom-pointer"
                        onMouseDown={(e) => this.handleZoomThreeModelDimensionChart(e, 'sw', position)}
                    ></div>
                    <div className="v-zoom-s-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomThreeModelDimensionChart(e, 's', position)}></div>
                    <div
                        className="v-zoom-se-resize v-report-zoom-pointer"
                        onMouseDown={(e) => this.handleZoomThreeModelDimensionChart(e, 'se', position)}
                    ></div>
                </div>
            </div>
        );
    }

    shouldComponentUpdate(nextProps, nextState) {
        const { componentState, component, lang, dataSource, selected, isUpdate } = this.props;
        if (!componentState || componentState == 'edit') {
            const { isEditSetting, legendData } = this.state;
            return (
                selected != nextProps.selected ||
                lang != nextProps.lang ||
                dataSource != nextProps.dataSource ||
                nextProps.isZoom ||
                nextProps.isMoving ||
                isUpdate != nextProps.isUpdate ||
                isEditSetting != nextState.isEditSetting ||
                legendData != nextState.legendData ||
                !objectUtility.isEqualAttributeObj(nextProps.component.attributes, component.attributes)
            );
        } else {
            return true;
        }
    }

    handleTriggerEdit() {
        this.setState({
            isEditSetting: !this.state.isEditSetting,
        });
    }

    handleSetLegend(legend) {
        this.setState({
            legendData: legend,
        });
    }

    handleListenCameraPosition(theta, phi, cameraDistance) {
        const { component, onPositionChange, index } = this.props;
        const { attributes } = component || {};
        let attributesJson = attributes && Object.assign({}, attributes);
        if (attributesJson.theta) {
            attributesJson.theta.value = theta;
        }
        if (attributesJson.phi) {
            attributesJson.phi.value = phi;
        }
        if (attributesJson.cameraDistance) {
            attributesJson.cameraDistance.value = cameraDistance;
        }
        const currentComponent = Object.assign({}, component, { attributes: attributesJson });
        onPositionChange && onPositionChange(currentComponent, index);
    }

    handleListenThreeModelDimensionChartMounted() {
        const { onComponentLoaded } = this.props;
        onComponentLoaded && onComponentLoaded();
    }

    handleMoveThreeModelDimensionChart(e) {
        const { isEditSetting } = this.state;
        if (isEditSetting) {
            return;
        }
        e = e || window.event;
        const { onMove, component, index } = this.props;
        onMove && onMove(e, component, index);
    }

    handleSelectThreeModelDimensionChart(e) {
        const { isEditSetting } = this.state;
        if (isEditSetting) {
            return;
        }
        e = e || window.event;
        const { onSelect, component, index } = this.props;
        onSelect && onSelect(e, component, index);
    }

    handleZoomThreeModelDimensionChart(e, type, style) {
        e = e || window.event;
        e.stopPropagation();
        const { isEditSetting } = this.state;
        if (isEditSetting) {
            return;
        }
        const { onZoom } = this.props;
        onZoom && onZoom(e, type, style);
    }

    getAdjustedMetrics(dimensions, regionId) {
        const adjustedMetrics = [];
        if (dimensions && dimensions.length) {
            let dimensionIdsInRegion = null;
            if (regionId) {
                const { parts } = this.props;
                const partId = dimensions[0].modelId;
                const part = parts && parts.getById(partId);
                const regions = part && part.get('regions');
                const region = regions && regions.find((item) => item.get('id') == regionId);
                dimensionIdsInRegion = region && region.get('dimensionIds');
            }

            dimensions.forEach((item) => {
                const { metrics, lowerTol, upperTol, code, nominal, isFunctional, id } = item;
                if (isFunctional) {
                    return;
                }
                if (regionId && dimensionIdsInRegion && dimensionIdsInRegion.indexOf(id) == -1) {
                    return;
                }
                const dimension = {
                    lowerTol,
                    upperTol,
                    code,
                    nominal,
                };
                if (metrics) {
                    const metricsLength = metrics.length;
                    const { actual, deviation } = metrics[metricsLength - 1] || {};
                    metricsLength > -1 &&
                        adjustedMetrics.push({
                            dimension,
                            actual,
                            deviation,
                        });
                }
            });
        }
        return adjustedMetrics;
    }
}

export default reduxUtility.connectComponent({
    component: ThreeDimensionalDeviationVisualizationChartControl,
    stateProps: ['lang', 'parts'],
    actionProps: [],
});
