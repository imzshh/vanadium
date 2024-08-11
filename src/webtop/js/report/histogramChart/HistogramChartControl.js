/**
 * Created by benyue.liu on 2017/4/18.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as objectUtility from '../../utilities/objectUtility';
import HistogramChart from './HistogramChart';
import { getHistogramChartConfig } from './HistogramChartControlConfig';

class HistogramChartControl extends Component {
    render() {
        const { selected, componentState, component, isMoving, isZoom, lang, dataSource } = this.props;
        const formConfig = getHistogramChartConfig(lang);
        const { top, left, width, height, dimensionId, timeFrom, timeTo, codes, limit, borderColor, borderWidth, borderType } =
            objectUtility.integratedReportComponentData(this.props, formConfig);
        const params = { dimensionId, timeFrom, timeTo, codes, limit };
        const config = { width, height, borderColor, borderWidth, borderType };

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
                <HistogramChart
                    componentState={componentState}
                    params={params}
                    config={config}
                    dataSource={chartData}
                    dataStatus={dataStatus}
                    onDataRequest={this.handleListenHistogramChartDataRequest.bind(this)}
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
                    <HistogramChart
                        componentState={componentState}
                        params={params}
                        config={config}
                        dataSource={chartData}
                        dataStatus={dataStatus}
                        onDataRequest={this.handleListenHistogramChartDataRequest.bind(this)}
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
                <div className="v-report-chart" onMouseDown={this.handleMoveHistogramChart.bind(this)} onClick={this.handleSelectHistogramChart.bind(this)}>
                    <HistogramChart
                        componentState={componentState}
                        params={params}
                        isMoving={isMoving}
                        config={config}
                        dataSource={chartData}
                        dataStatus={dataStatus}
                        onDataRequest={this.handleListenHistogramChartDataRequest.bind(this)}
                    />
                </div>
                <div className={zoomClassName}>
                    <div className="v-zoom-nw-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomHistogramComponent(e, 'nw', defaultStyle)}></div>
                    <div className="v-zoom-n-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomHistogramComponent(e, 'n', defaultStyle)}></div>
                    <div className="v-zoom-ne-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomHistogramComponent(e, 'ne', defaultStyle)}></div>
                    <div className="v-zoom-w-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomHistogramComponent(e, 'w', defaultStyle)}></div>
                    <div className="v-zoom-e-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomHistogramComponent(e, 'e', defaultStyle)}></div>
                    <div className="v-zoom-sw-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomHistogramComponent(e, 'sw', defaultStyle)}></div>
                    <div className="v-zoom-s-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomHistogramComponent(e, 's', defaultStyle)}></div>
                    <div className="v-zoom-se-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomHistogramComponent(e, 'se', defaultStyle)}></div>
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

    handleListenHistogramChartDataRequest(data, status) {
        const { component, onComponentData } = this.props;
        const { id } = component || {};
        onComponentData && onComponentData({ id, status, data });
    }

    handleMoveHistogramChart(e) {
        const { onMove, component, index } = this.props;
        onMove && onMove(e, component, index);
    }

    handleSelectHistogramChart(e) {
        const { onSelect, component, index } = this.props;
        onSelect && onSelect(e, component, index);
    }

    handleZoomHistogramComponent(e, type, style) {
        e = e || window.event;
        e.stopPropagation();
        const { onZoom } = this.props;
        onZoom && onZoom(e, type, style);
    }
}

export default reduxUtility.connectComponent({
    component: HistogramChartControl,
    stateProps: ['lang'],
    actionProps: [],
});
