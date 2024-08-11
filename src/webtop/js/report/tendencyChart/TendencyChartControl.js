/**
 * Created by benyue.liu on 2017/4/20.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as objectUtility from '../../utilities/objectUtility';
import TendencyChart from './TendencyChart';
import { getTendencyChartConfig } from './TendencyChartControlConfig';

class TendencyChartControl extends Component {
    render() {
        const { selected, componentState, component, dataSource, isMoving, isZoom, lang, dataSourceNames } = this.props;
        const formConfig = getTendencyChartConfig(lang);
        const {
            top,
            left,
            width,
            height,
            dimensionId,
            timeFrom,
            timeTo,
            limit,
            codes,
            borderColor,
            borderWidth,
            borderType,
            chartType,
            valueType,
            isShowNullValue,
            DataSourceName,
        } = objectUtility.integratedReportComponentData(this.props, formConfig);
        const params = { dimensionId, timeFrom, timeTo, limit, codes };
        const config = { chartType, valueType, isShowNullValue, borderColor, borderWidth, borderType, DataSourceName };

        let metricSet = null;
        let dataStatus = null;
        if (dataSourceNames && DataSourceName && dataSourceNames.indexOf(DataSourceName) == -1) {
            dataStatus = 600;
        }

        dataSource &&
            dataSource.forEach((item) => {
                const { data, name, status, id } = item;
                if (DataSourceName) {
                    const { dimensions } = data || {};
                    if (name == DataSourceName) {
                        dataStatus = status;
                        let dimensionsList = [];
                        dimensions &&
                            dimensions.forEach((dimension) => {
                                if (dimension.id == dimensionId) {
                                    dimensionsList.push(dimension);
                                }
                            });
                        metricSet = { dimensions: dimensionsList };
                    }
                } else {
                    if (component.id == id) {
                        metricSet = data;
                        dataStatus = status;
                    }
                }
            });

        if (componentState == 'archived') {
            return (
                <TendencyChart
                    componentState={componentState}
                    params={params}
                    chartConfig={config}
                    dataSource={metricSet}
                    dataStatus={dataStatus}
                    onDataRequest={this.handleListenTendencyChartDataRequest.bind(this)}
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
                    <TendencyChart
                        componentState={componentState}
                        params={params}
                        chartConfig={config}
                        dataSource={metricSet}
                        dataStatus={dataStatus}
                        onDataRequest={this.handleListenTendencyChartDataRequest.bind(this)}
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
                <div className="v-report-chart" onMouseDown={this.handleMoveTendencyChart.bind(this)} onClick={this.handleSelectTendencyChart.bind(this)}>
                    <TendencyChart
                        componentState={componentState}
                        params={params}
                        chartConfig={config}
                        isMoving={isMoving}
                        dataStatus={dataStatus}
                        dataSource={metricSet}
                        onDataRequest={this.handleListenTendencyChartDataRequest.bind(this)}
                    />
                </div>
                <div className={zoomClassName}>
                    <div
                        className="v-zoom-nw-resize v-report-zoom-pointer"
                        onMouseDown={(e) => this.handleZoomTendencyChartComponent(e, 'nw', defaultStyle)}
                    ></div>
                    <div
                        className="v-zoom-n-resize v-report-zoom-pointer"
                        onMouseDown={(e) => this.handleZoomTendencyChartComponent(e, 'n', defaultStyle)}
                    ></div>
                    <div
                        className="v-zoom-ne-resize v-report-zoom-pointer"
                        onMouseDown={(e) => this.handleZoomTendencyChartComponent(e, 'ne', defaultStyle)}
                    ></div>
                    <div
                        className="v-zoom-w-resize v-report-zoom-pointer"
                        onMouseDown={(e) => this.handleZoomTendencyChartComponent(e, 'w', defaultStyle)}
                    ></div>
                    <div
                        className="v-zoom-e-resize v-report-zoom-pointer"
                        onMouseDown={(e) => this.handleZoomTendencyChartComponent(e, 'e', defaultStyle)}
                    ></div>
                    <div
                        className="v-zoom-sw-resize v-report-zoom-pointer"
                        onMouseDown={(e) => this.handleZoomTendencyChartComponent(e, 'sw', defaultStyle)}
                    ></div>
                    <div
                        className="v-zoom-s-resize v-report-zoom-pointer"
                        onMouseDown={(e) => this.handleZoomTendencyChartComponent(e, 's', defaultStyle)}
                    ></div>
                    <div
                        className="v-zoom-se-resize v-report-zoom-pointer"
                        onMouseDown={(e) => this.handleZoomTendencyChartComponent(e, 'se', defaultStyle)}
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

    handleListenTendencyChartDataRequest(data, status) {
        const { component, onComponentData } = this.props;
        const { id } = component || {};
        onComponentData && onComponentData({ id, status, data });
    }

    handleMoveTendencyChart(e) {
        const { onMove, component, index } = this.props;
        onMove && onMove(e, component, index);
    }

    handleSelectTendencyChart(e) {
        const { onSelect, component, index } = this.props;
        onSelect && onSelect(e, component, index);
    }

    handleZoomTendencyChartComponent(e, type, style) {
        e = e || window.event;
        e.stopPropagation();
        const { onZoom } = this.props;
        onZoom && onZoom(e, type, style);
    }
}
export default reduxUtility.connectComponent({
    component: TendencyChartControl,
    stateProps: ['lang'],
    actionProps: [],
});
