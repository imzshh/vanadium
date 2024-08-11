/**
 * Created by benyue.liu on 2017/4/18.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as objectUtility from '../../utilities/objectUtility';
import ControlChart from './ControlChart';
import { getControlChartConfig } from './ControlChartControlConfig';

class ControlChartControl extends Component {
    render() {
        const { selected, componentState, component, isMoving, isZoom, lang, dataSource } = this.props;
        const formConfig = getControlChartConfig(lang);
        const {
            top,
            left,
            width,
            height,
            dimensionId,
            limit,
            timeFrom,
            timeTo,
            codes,
            controlChartModes,
            subGroupCapacity,
            borderColor,
            borderWidth,
            borderType,
        } = objectUtility.integratedReportComponentData(this.props, formConfig);
        const controlParams = { dimensionId, limit, timeFrom, timeTo, codes, controlChartModes, subGroupCapacity };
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
                <ControlChart
                    componentState={componentState}
                    params={controlParams}
                    config={config}
                    dataSource={chartData}
                    dataStatus={dataStatus}
                    onDataRequest={this.handleListenControlChartDataRequest.bind(this)}
                    onLoaded={this.handleListenControlChartMounted.bind(this)}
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
                    <ControlChart
                        componentState={componentState}
                        params={controlParams}
                        config={config}
                        dataSource={chartData}
                        dataStatus={dataStatus}
                        onDataRequest={this.handleListenControlChartDataRequest.bind(this)}
                        onLoaded={this.handleListenControlChartMounted.bind(this)}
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
                <div className="v-report-chart" onMouseDown={this.handleMoveControlChart.bind(this)} onClick={this.handleSelectControlChart.bind(this)}>
                    <ControlChart
                        componentState={componentState}
                        params={controlParams}
                        isMoving={isMoving}
                        config={config}
                        dataSource={chartData}
                        dataStatus={dataStatus}
                        onDataRequest={this.handleListenControlChartDataRequest.bind(this)}
                    />
                </div>
                <div className={zoomClassName}>
                    <div className="v-zoom-nw-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomControlComponent(e, 'nw', defaultStyle)}></div>
                    <div className="v-zoom-n-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomControlComponent(e, 'n', defaultStyle)}></div>
                    <div className="v-zoom-ne-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomControlComponent(e, 'ne', defaultStyle)}></div>
                    <div className="v-zoom-w-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomControlComponent(e, 'w', defaultStyle)}></div>
                    <div className="v-zoom-e-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomControlComponent(e, 'e', defaultStyle)}></div>
                    <div className="v-zoom-sw-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomControlComponent(e, 'sw', defaultStyle)}></div>
                    <div className="v-zoom-s-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomControlComponent(e, 's', defaultStyle)}></div>
                    <div className="v-zoom-se-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomControlComponent(e, 'se', defaultStyle)}></div>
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

    handleListenControlChartMounted() {
        const { onComponentLoaded } = this.props;
        onComponentLoaded && onComponentLoaded();
    }

    handleListenControlChartDataRequest(data, status) {
        const { component, onComponentData } = this.props;
        const { id } = component || {};
        onComponentData && onComponentData({ id, status, data });
    }

    handleMoveControlChart(e) {
        const { onMove, component, index } = this.props;
        onMove && onMove(e, component, index);
    }

    handleSelectControlChart(e) {
        const { onSelect, component, index } = this.props;
        onSelect && onSelect(e, component, index);
    }

    handleZoomControlComponent(e, type, style) {
        e = e || window.event;
        e.stopPropagation();
        const { onZoom } = this.props;
        onZoom && onZoom(e, type, style);
    }
}
export default reduxUtility.connectComponent({
    component: ControlChartControl,
    stateProps: ['lang'],
    actionProps: [],
});
