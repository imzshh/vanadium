/**
 * Created by benyue.liu on 2017/4/26.
 */
import React, { Component } from 'react';
import * as objectUtility from '../../utilities/objectUtility';
import * as reduxUtility from '../../utilities/reduxUtility';
import CIIChart from './CIIChart';
import { getCIIChartConfig } from './CIIChartControlConfig';

class CIIChartControl extends Component {
    render() {
        const { selected, component, componentState, isMoving, isZoom, lang, dataSource } = this.props;
        const formConfig = getCIIChartConfig(lang);
        const { top, left, width, height, partId, timeFrom, timeTo, statisticPeriodType, targetLineValue, borderColor, borderWidth, borderType } =
            objectUtility.integratedReportComponentData(this.props, formConfig);
        const params = { partId, timeFrom, timeTo, statisticPeriodType };
        const config = { width, height, targetLineValue, borderColor, borderWidth, borderType };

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
                <CIIChart
                    componentState={componentState}
                    params={params}
                    chartConfig={config}
                    dataSource={chartData}
                    dataStatus={dataStatus}
                    onDataRequest={this.handleListenChartDataRequest.bind(this)}
                    onLoaded={this.handleListenChartMounted.bind(this)}
                />
            );
        }

        let defaultStyle = {
            position: 'absolute',
            top: top,
            left: left,
            width: width,
            height: height,
        };

        if (componentState == 'export') {
            return (
                <div style={defaultStyle}>
                    <CIIChart
                        componentState={componentState}
                        params={params}
                        chartConfig={config}
                        dataSource={chartData}
                        dataStatus={dataStatus}
                        onDataRequest={this.handleListenChartDataRequest.bind(this)}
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
                <div className="v-report-chart" onMouseDown={this.handleMoveCIIChart.bind(this)} onClick={this.handleSelectCIIChart.bind(this)}>
                    <CIIChart
                        componentState={componentState}
                        params={params}
                        chartConfig={config}
                        isMoving={isMoving}
                        dataSource={chartData}
                        dataStatus={dataStatus}
                        onDataRequest={this.handleListenChartDataRequest.bind(this)}
                    />
                </div>
                <div className={zoomClassName}>
                    <div className="v-zoom-nw-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomCIIChartComponent(e, 'nw', defaultStyle)}></div>
                    <div className="v-zoom-n-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomCIIChartComponent(e, 'n', defaultStyle)}></div>
                    <div className="v-zoom-ne-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomCIIChartComponent(e, 'ne', defaultStyle)}></div>
                    <div className="v-zoom-w-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomCIIChartComponent(e, 'w', defaultStyle)}></div>
                    <div className="v-zoom-e-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomCIIChartComponent(e, 'e', defaultStyle)}></div>
                    <div className="v-zoom-sw-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomCIIChartComponent(e, 'sw', defaultStyle)}></div>
                    <div className="v-zoom-s-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomCIIChartComponent(e, 's', defaultStyle)}></div>
                    <div className="v-zoom-se-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomCIIChartComponent(e, 'se', defaultStyle)}></div>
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

    handleListenChartDataRequest(data, status) {
        const { component, onComponentData } = this.props;
        const { id } = component || {};
        onComponentData && onComponentData({ id, status, data });
    }

    handleMoveCIIChart(e) {
        const { onMove, index, component } = this.props;
        onMove && onMove(e, component, index);
    }

    handleSelectCIIChart(e) {
        const { onSelect, index, component } = this.props;
        onSelect && onSelect(e, component, index);
    }

    handleZoomCIIChartComponent(e, type, style) {
        e = e || window.event;
        e.stopPropagation();
        const { onZoom } = this.props;
        onZoom && onZoom(e, type, style);
    }
}
export default reduxUtility.connectComponent({
    component: CIIChartControl,
    stateProps: ['lang'],
    actionProps: [],
});
