/**
 * Created by benyue.liu on 2017/4/25.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as objectUtility from '../../utilities/objectUtility';
import CpOrPpChart from './CpOrPpChart';
import { getCpOrPpChartConfig } from './CpOrPpChartControlConfig';

class CpOrPpChartControl extends Component {
    render() {
        const { selected, componentState, component, isMoving, isZoom, lang, dataSource } = this.props;
        const formConfig = getCpOrPpChartConfig(lang);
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
        const cpOrPpParams = { partId, regionId, timeFrom, timeTo: reportTimePoint, periodType, reportDurationType, reportStatType, spec, reject };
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
                <CpOrPpChart
                    componentState={componentState}
                    params={cpOrPpParams}
                    chartConfig={chartConfig}
                    dataSource={chartData}
                    dataStatus={dataStatus}
                    onDataRequest={this.handleListenCpOrCpkChartDataRequest.bind(this)}
                    onLoaded={this.handleListenCpOrPpChartMounted.bind(this)}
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

        if (componentState == 'archived' || componentState == 'export') {
            return (
                <div style={defaultStyle}>
                    <CpOrPpChart
                        componentState={componentState}
                        params={cpOrPpParams}
                        chartConfig={chartConfig}
                        dataSource={chartData}
                        dataStatus={dataStatus}
                        onDataRequest={this.handleListenCpOrCpkChartDataRequest.bind(this)}
                        onLoaded={this.handleListenCpOrPpChartMounted.bind(this)}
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
                <div className="v-report-chart" onMouseDown={this.handleMoveCpOrPpChart.bind(this)} onClick={this.handleSelectCpOrPpChart.bind(this)}>
                    <CpOrPpChart
                        componentState={componentState}
                        params={cpOrPpParams}
                        chartConfig={chartConfig}
                        isMoving={isMoving}
                        dataSource={chartData}
                        dataStatus={dataStatus}
                        onDataRequest={this.handleListenCpOrCpkChartDataRequest.bind(this)}
                    />
                </div>
                <div className={zoomClassName}>
                    <div className="v-zoom-nw-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomCpOrPpComponent(e, 'nw', defaultStyle)}></div>
                    <div className="v-zoom-n-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomCpOrPpComponent(e, 'n', defaultStyle)}></div>
                    <div className="v-zoom-ne-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomCpOrPpComponent(e, 'ne', defaultStyle)}></div>
                    <div className="v-zoom-w-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomCpOrPpComponent(e, 'w', defaultStyle)}></div>
                    <div className="v-zoom-e-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomCpOrPpComponent(e, 'e', defaultStyle)}></div>
                    <div className="v-zoom-sw-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomCpOrPpComponent(e, 'sw', defaultStyle)}></div>
                    <div className="v-zoom-s-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomCpOrPpComponent(e, 's', defaultStyle)}></div>
                    <div className="v-zoom-se-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomCpOrPpComponent(e, 'se', defaultStyle)}></div>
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

    handleListenCpOrPpChartMounted() {
        const { onComponentLoaded } = this.props;
        onComponentLoaded && onComponentLoaded();
    }

    handleListenCpOrCpkChartDataRequest(data, status) {
        const { component, onComponentData } = this.props;
        const { id } = component || {};
        onComponentData && onComponentData({ id, status, data });
    }

    handleMoveCpOrPpChart(e) {
        const { component, index, onMove } = this.props;
        onMove && onMove(e, component, index);
    }

    handleSelectCpOrPpChart(e) {
        const { component, index, onSelect } = this.props;
        onSelect && onSelect(e, component, index);
    }

    handleZoomCpOrPpComponent(e, type, style) {
        e = e || window.event;
        e.stopPropagation();
        const { onZoom } = this.props;
        onZoom && onZoom(e, type, style);
    }
}
export default reduxUtility.connectComponent({
    component: CpOrPpChartControl,
    stateProps: ['lang'],
    actionProps: [],
});
