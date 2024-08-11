/**
 * Created by benyue.liu on 2017/4/26.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as objectUtility from '../../utilities/objectUtility';
import ParetoChart from './ParetoChart';
import { getParetoChartConfig } from './ParetoChartControlConfig';

class ParetoChartControl extends Component {
    render() {
        const { selected, componentState, component, isMoving, isZoom, lang, dataSource } = this.props;
        const formConfig = getParetoChartConfig(lang);
        const {
            top,
            left,
            width,
            height,
            partId,
            regionId,
            timeFrom,
            timeTo,
            codes,
            limit,
            orderByDesc,
            displayLine,
            statType,
            borderColor,
            borderWidth,
            borderType,
            avgLine,
            rangeLine,
            sigmaLine,
            sixSigmaLine,
            cpLine,
            cpkLine,
            ppLine,
            ppkLine,
            specLine,
        } = objectUtility.integratedReportComponentData(this.props, formConfig);
        const paretoParams = { partId, regionId, timeFrom, timeTo, codes, limit, orderByDesc, statType };
        const paretoChartConfig = {
            width,
            height,
            displayLine,
            avgLine,
            rangeLine,
            sigmaLine,
            sixSigmaLine,
            cpLine,
            cpkLine,
            ppLine,
            ppkLine,
            specLine,
            borderColor,
            borderWidth,
            borderType,
        };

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
                <ParetoChart
                    componentState={componentState}
                    params={paretoParams}
                    chartConfig={paretoChartConfig}
                    dataSource={chartData}
                    dataStatus={dataStatus}
                    onDataRequest={this.handleListenParetoChartDataRequest.bind(this)}
                    onLoaded={this.handleListenParetoChartMounted.bind(this)}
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
                    <ParetoChart
                        componentState={componentState}
                        params={paretoParams}
                        chartConfig={paretoChartConfig}
                        dataSource={chartData}
                        dataStatus={dataStatus}
                        onDataRequest={this.handleListenParetoChartDataRequest.bind(this)}
                        onLoaded={this.handleListenParetoChartMounted.bind(this)}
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
                <div className="v-report-chart" onMouseDown={this.handleMoveParetoChart.bind(this)} onClick={this.handleSelectParetoChart.bind(this)}>
                    <ParetoChart
                        componentState={componentState}
                        params={paretoParams}
                        chartConfig={paretoChartConfig}
                        isMoving={isMoving}
                        dataSource={chartData}
                        dataStatus={dataStatus}
                        onDataRequest={this.handleListenParetoChartDataRequest.bind(this)}
                    />
                </div>
                <div className={zoomClassName}>
                    <div
                        className="v-zoom-nw-resize v-report-zoom-pointer"
                        onMouseDown={(e) => this.handleZoomParetoChartComponent(e, 'nw', defaultStyle)}
                    ></div>
                    <div className="v-zoom-n-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomParetoChartComponent(e, 'n', defaultStyle)}></div>
                    <div
                        className="v-zoom-ne-resize v-report-zoom-pointer"
                        onMouseDown={(e) => this.handleZoomParetoChartComponent(e, 'ne', defaultStyle)}
                    ></div>
                    <div className="v-zoom-w-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomParetoChartComponent(e, 'w', defaultStyle)}></div>
                    <div className="v-zoom-e-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomParetoChartComponent(e, 'e', defaultStyle)}></div>
                    <div
                        className="v-zoom-sw-resize v-report-zoom-pointer"
                        onMouseDown={(e) => this.handleZoomParetoChartComponent(e, 'sw', defaultStyle)}
                    ></div>
                    <div className="v-zoom-s-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomParetoChartComponent(e, 's', defaultStyle)}></div>
                    <div
                        className="v-zoom-se-resize v-report-zoom-pointer"
                        onMouseDown={(e) => this.handleZoomParetoChartComponent(e, 'se', defaultStyle)}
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

    handleListenParetoChartMounted() {
        const { onComponentLoaded } = this.props;
        onComponentLoaded && onComponentLoaded();
    }

    handleListenParetoChartDataRequest(data, status) {
        const { component, onComponentData } = this.props;
        const { id } = component || {};
        onComponentData && onComponentData({ id, status, data });
    }

    handleMoveParetoChart(e) {
        const { onMove, component, index } = this.props;
        onMove && onMove(e, component, index);
    }

    handleSelectParetoChart(e) {
        const { onSelect, component, index } = this.props;
        onSelect && onSelect(e, component, index);
    }

    handleZoomParetoChartComponent(e, type, style) {
        e = e || window.event;
        e.stopPropagation();
        const { onZoom } = this.props;
        onZoom && onZoom(e, type, style);
    }
}
export default reduxUtility.connectComponent({
    component: ParetoChartControl,
    stateProps: ['lang'],
    actionProps: [],
});
