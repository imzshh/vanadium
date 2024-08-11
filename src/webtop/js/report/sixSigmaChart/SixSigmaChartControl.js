/**
 * Created by benyue.liu on 2017/4/26.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as objectUtility from '../../utilities/objectUtility';
import SixSigmaChart from './SixSigmaChart';
import { getSixSigmaChartConfig } from './SixSigmaChartControlConfig';

class SixSigmaChartControl extends Component {
    render() {
        const { selected, componentState, component, isMoving, isZoom, lang, dataSource } = this.props;
        const formConfig = getSixSigmaChartConfig(lang);
        const {
            top,
            left,
            width,
            height,
            partId,
            regionId,
            timeFrom,
            timeTo,
            periodType,
            reportDurationType,
            reportTime,
            reportStatType,
            spec,
            reject,
            showFormatter,
            borderColor,
            borderWidth,
            borderType,
        } = objectUtility.integratedReportComponentData(this.props, formConfig);
        const reportTimePoint = periodType == '16' || periodType == 16 ? timeTo : reportTime;
        const sixSigmaParams = { partId, regionId, timeFrom, timeTo: reportTimePoint, periodType, reportDurationType, reportStatType, spec, reject };
        const chartConfig = { width, height, showFormatter, borderColor, borderWidth, borderType };

        let chartData = null;
        let dataStatus = null;
        dataSource &&
            dataSource.forEach((item) => {
                const { data, status, id } = item || {};
                if (component.id == id) {
                    chartData = data;
                    dataStatus = status;
                }
            });

        if (componentState == 'archived') {
            return (
                <SixSigmaChart
                    componentState={componentState}
                    params={sixSigmaParams}
                    chartConfig={chartConfig}
                    dataSource={chartData}
                    dataStatus={dataStatus}
                    onDataRequest={this.handleListenSixSigmaChartDataRequest.bind(this)}
                    onLoaded={this.handleListenSixSigmaChartMounted.bind(this)}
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
                    <SixSigmaChart
                        componentState={componentState}
                        params={sixSigmaParams}
                        chartConfig={chartConfig}
                        dataSource={chartData}
                        dataStatus={dataStatus}
                        onDataRequest={this.handleListenSixSigmaChartDataRequest.bind(this)}
                        onLoaded={this.handleListenSixSigmaChartMounted.bind(this)}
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
                <div className="v-report-chart" onMouseDown={this.handleMoveSixSigmaChart.bind(this)} onClick={this.handleSelectSixSigmaChart.bind(this)}>
                    <SixSigmaChart
                        componentState={componentState}
                        params={sixSigmaParams}
                        chartConfig={chartConfig}
                        isMoving={isMoving}
                        dataSource={chartData}
                        dataStatus={dataStatus}
                        onDataRequest={this.handleListenSixSigmaChartDataRequest.bind(this)}
                    />
                </div>
                <div className={zoomClassName}>
                    <div
                        className="v-zoom-nw-resize v-report-zoom-pointer"
                        onMouseDown={(e) => this.handleZoomSixSigmaChartComponent(e, 'nw', defaultStyle)}
                    ></div>
                    <div
                        className="v-zoom-n-resize v-report-zoom-pointer"
                        onMouseDown={(e) => this.handleZoomSixSigmaChartComponent(e, 'n', defaultStyle)}
                    ></div>
                    <div
                        className="v-zoom-ne-resize v-report-zoom-pointer"
                        onMouseDown={(e) => this.handleZoomSixSigmaChartComponent(e, 'ne', defaultStyle)}
                    ></div>
                    <div
                        className="v-zoom-w-resize v-report-zoom-pointer"
                        onMouseDown={(e) => this.handleZoomSixSigmaChartComponent(e, 'w', defaultStyle)}
                    ></div>
                    <div
                        className="v-zoom-e-resize v-report-zoom-pointer"
                        onMouseDown={(e) => this.handleZoomSixSigmaChartComponent(e, 'e', defaultStyle)}
                    ></div>
                    <div
                        className="v-zoom-sw-resize v-report-zoom-pointer"
                        onMouseDown={(e) => this.handleZoomSixSigmaChartComponent(e, 'sw', defaultStyle)}
                    ></div>
                    <div
                        className="v-zoom-s-resize v-report-zoom-pointer"
                        onMouseDown={(e) => this.handleZoomSixSigmaChartComponent(e, 's', defaultStyle)}
                    ></div>
                    <div
                        className="v-zoom-se-resize v-report-zoom-pointer"
                        onMouseDown={(e) => this.handleZoomSixSigmaChartComponent(e, 'se', defaultStyle)}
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

    handleListenSixSigmaChartMounted() {
        const { onComponentLoaded } = this.props;
        onComponentLoaded && onComponentLoaded();
    }

    handleListenSixSigmaChartDataRequest(data, status) {
        const { component, onComponentData } = this.props;
        const { id } = component || {};
        onComponentData && onComponentData({ id, status, data });
    }

    handleMoveSixSigmaChart(e) {
        const { onMove, component, index } = this.props;
        onMove && onMove(e, component, index);
    }

    handleSelectSixSigmaChart(e) {
        const { onSelect, component, index } = this.props;
        onSelect && onSelect(e, component, index);
    }

    handleZoomSixSigmaChartComponent(e, type, style) {
        e = e || window.event;
        e.stopPropagation();
        const { onZoom } = this.props;
        onZoom && onZoom(e, type, style);
    }
}
export default reduxUtility.connectComponent({
    component: SixSigmaChartControl,
    stateProps: ['lang'],
    actionProps: [],
});
