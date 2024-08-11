/**
 * Created by idas on 2016/8/9.
 */
import React, { Component } from 'react';
import * as objectUtility from '../utilities/objectUtility';
import * as webtop from '../utilities/webtopUtility';
import * as rendererUtility from '../utilities/rendererUtility';
import DateTime from '../utilities/DateTime';

class CrossCorrelationPartsChart extends Component {
    render() {
        const { chartType } = this.props;
        let divStyle = {
            height: 'calc(100vh - 280px)',
            minHeight: 300,
            overflow: 'hidden',
        };
        if (chartType == 'scatter') {
            divStyle.width = 'calc(100vh - 280px)';
            divStyle.minWidth = 300;
        }
        return <div ref="container" style={divStyle}></div>;
    }

    componentDidMount() {
        this.setChart();
        this.handleWindowResizeListenEvent = () => {
            const myChart = this.myChart;
            if (myChart) {
                myChart.resize();
            }
        };
        webtop.addEventHandler('resize', this.handleWindowResizeListenEvent);
    }

    componentWillUnmount() {
        if (this.handleWindowResizeListenEvent && typeof this.handleWindowResizeListenEvent === 'function') {
            webtop.removeEventHandler('resize', this.handleWindowResizeListenEvent);
        }
    }

    componentDidUpdate(nextProps) {
        const { isShowEmpty, chartType, correlationDimensions, data } = this.props;
        let isUpdateChart =
            correlationDimensions != nextProps.correlationDimensions ||
            chartType != nextProps.chartType ||
            data != nextProps.data ||
            isShowEmpty != nextProps.isShowEmpty;
        if (isUpdateChart) {
            this.setChart();
        }
        this.myChart && this.myChart.resize();
    }

    setChart() {
        const { data, animation, isShowEmpty, chartType, correlationDimensions } = this.props;
        const myChart = (this.myChart = rendererUtility.renderChart(this.refs.container, 'canvas'));
        let series = [],
            legend = [],
            xAxis = [],
            minValueX = null,
            maxValueX = 0,
            minValueY = null,
            maxValueY = 0;
        if (data) {
            const { dimensions, cycles, metrics } = data[0] || {};
            const metricSet2 = data[1] || {};
            const dimensions2 = metricSet2.dimensions;
            const cycles2 = metricSet2.cycles;
            const metrics2 = metricSet2.metrics;
            if (!cycles.length) {
                return;
            }
            const cycleObj = this.getCycleData(cycles, cycles2);
            const { dimensionObj, legendData } = this.getDimensionData(dimensions, dimensions2);
            if (legendData) {
                legend = legendData;
            }
            metrics &&
                metrics.forEach((metric) => {
                    let deviation = metric.deviation;
                    const cCycle = cycleObj['cycle_' + metric.cycleId];
                    if (cCycle) {
                        if (metric.deviation === undefined && !isShowEmpty) {
                            deviation = '';
                            return;
                        }
                        if (chartType == 'scatter') {
                            dimensionObj['dimension1_' + metric.dimensionId] && dimensionObj['dimension1_' + metric.dimensionId].push(deviation);
                            if (!minValueX && minValueX !== 0 && (deviation || deviation === 0)) {
                                minValueX = deviation;
                            }
                            xAxis.push(deviation);
                            minValueX = deviation > minValueX ? minValueX : deviation;
                            maxValueX = deviation > maxValueX ? deviation : maxValueX;
                            return;
                        }
                        const cDimension = dimensionObj['dimension_' + metric.dimensionId];
                        if (cDimension) {
                            dimensionObj['dimension_' + metric.dimensionId].data.push(deviation);
                            xAxis.push(cCycle.code + ' / ' + cCycle.startedAt);
                        }
                    }
                });
            metrics2 &&
                metrics2.forEach((metric) => {
                    let deviation = metric.deviation;
                    const cCycle = cycleObj['cycle_' + metric.cycleId];
                    if (cCycle) {
                        if (metric.deviation === undefined && !isShowEmpty) {
                            deviation = '';
                            return;
                        }
                        if (!minValueY && minValueY !== 0 && (deviation || deviation === 0)) {
                            minValueY = deviation;
                        }
                        minValueY = deviation > minValueY ? minValueY : deviation;
                        maxValueY = deviation > maxValueY ? deviation : maxValueY;
                        if (chartType == 'scatter') {
                            dimensionObj['dimension2_' + metric.dimensionId] && dimensionObj['dimension2_' + metric.dimensionId].push(deviation);
                            return;
                        }
                        const cDimension = dimensionObj['dimension_' + metric.dimensionId];
                        if (cDimension) {
                            dimensionObj['dimension_' + metric.dimensionId].data.push(deviation);
                            xAxis.push(cCycle.code + ' / ' + cCycle.startedAt);
                        }
                    }
                });
            if (chartType == 'scatter') {
                const keys = Object.keys(dimensionObj);
                if (keys && keys.length) {
                    const scatterYAxis = [];
                    const dim1 = dimensionObj[keys[0]];
                    const dim2 = dimensionObj[keys[1]];
                    for (let i = 0; i < dim1.length; i++) {
                        scatterYAxis.push([dim1[i], dim2[i]]);
                    }
                    series.push({
                        name: legendData[0],
                        type: 'scatter',
                        data: scatterYAxis,
                    });
                }
            } else {
                Object.keys(dimensionObj).forEach((key) => {
                    series.push(dimensionObj[key]);
                });
            }
        }
        const optionXAxis = {
            type: 'category',
            show: false,
            data: xAxis,
        };
        if (chartType == 'scatter') {
            optionXAxis.show = true;
            optionXAxis.type = 'value';
            optionXAxis.min = objectUtility.toFixed(minValueX ? minValueX - 0.1 : -0.1, 1);
            optionXAxis.max = objectUtility.toFixed(maxValueX + 0.1, 1);
        }
        const optionYAxis = {
            type: 'value',
            min: objectUtility.toFixed(minValueY ? minValueY - 0.1 : -0.1, 1),
            max: objectUtility.toFixed(maxValueY + 0.1, 1),
        };

        const option = {
            animation: animation,
            tooltip: {
                trigger: 'axis',
                confine: true,
            },
            legend: {
                data: legend,
                orient: 'horizontal',
                selectedMode: false,
                left: 'center',
            },
            grid: {
                left: 5,
                right: 5,
                bottom: 5,
                containLabel: true,
            },
            xAxis: optionXAxis,
            yAxis: optionYAxis,
            series: series,
        };
        myChart.setOption(option);
    }

    getCycleData(cycles1, cycles2) {
        const cycleObj = {};
        cycles1 &&
            cycles1.forEach((item1) => {
                const date1 = item1.startedAt ? DateTime.parse(item1.startedAt).toString() : '';
                cycleObj['cycle_' + item1.id] = {
                    code: item1.code,
                    startedAt: date1,
                };
            });
        cycles2 &&
            cycles2.forEach((item2) => {
                const date2 = item2.startedAt ? DateTime.parse(item2.startedAt).toString() : '';
                cycleObj['cycle_' + item2.id] = {
                    code: item2.code,
                    startedAt: date2,
                };
            });
        return cycleObj;
    }

    getDimensionData(dimensions1, dimensions2) {
        const { chartType, correlationDimensions } = this.props;
        const dimensionObj = {};
        const legendData = [];
        let legendScatter = '';
        if (chartType == 'scatter') {
            if (correlationDimensions && correlationDimensions.length) {
                dimensionObj['dimension1_' + correlationDimensions[0].dimensionId1] = [];
                dimensionObj['dimension2_' + correlationDimensions[0].dimensionId2] = [];
            }
        }
        const cDimensionObj = this.getCorrelationDimensions();
        dimensions1 &&
            dimensions1.forEach((dimension1) => {
                if (!cDimensionObj['dimension1_' + dimension1.id] || dimensionObj['dimension_' + dimension1.id]) {
                    return;
                }
                if (chartType == 'scatter' && dimensionObj['dimension1_' + dimension1.id]) {
                    legendScatter = dimension1.name;
                    return;
                }
                legendData.push(dimension1.name);
                dimensionObj['dimension_' + dimension1.id] = {
                    name: dimension1.name,
                    type: chartType || 'line',
                    symbol: 'circle',
                    symbolSize: 6,
                    showAllSymbol: true,
                    data: [],
                };
            });
        dimensions2 &&
            dimensions2.forEach((dimension2) => {
                if (!cDimensionObj['dimension2_' + dimension2.id] || dimensionObj['dimension_' + dimension2.id]) {
                    return;
                }
                if (chartType == 'scatter' && dimensionObj['dimension2_' + dimension2.id]) {
                    legendScatter = legendScatter + ' : ' + dimension2.name;
                    return;
                }
                legendData.push(dimension2.name);
                dimensionObj['dimension_' + dimension2.id] = {
                    name: dimension2.name,
                    type: chartType || 'line',
                    symbol: 'circle',
                    symbolSize: 6,
                    showAllSymbol: true,
                    data: [],
                };
            });
        if (chartType == 'scatter') {
            return { dimensionObj, legendData: [legendScatter] };
        }
        return { dimensionObj, legendData };
    }

    getCorrelationDimensions() {
        const { correlationDimensions } = this.props;
        const correlationDimensionObj = {};
        correlationDimensions &&
            correlationDimensions.forEach((correlationDimension) => {
                correlationDimensionObj['dimension1_' + correlationDimension.dimensionId1] = true;
                correlationDimensionObj['dimension2_' + correlationDimension.dimensionId2] = true;
            });
        return correlationDimensionObj;
    }
}

module.exports = CrossCorrelationPartsChart;
