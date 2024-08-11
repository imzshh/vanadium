/**
 * Created by Administrator on 2016-7-11.
 */
import React, { Component } from 'react';
import * as objectUtility from '../utilities/objectUtility';
import * as webtop from '../utilities/webtopUtility';
import * as rendererUtility from '../utilities/rendererUtility';

class CorrelationScatterChart extends Component {
    render() {
        const { style } = this.props;
        let divStyle = {
            height: 'calc(100vh - 260px)',
            minHeight: 300,
            width: 'calc(100vh - 260px)',
            minWidth: 300,
        };
        if (style) {
            divStyle = Object.assign({}, divStyle, style);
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
        if (nextProps.data != this.props.data) {
            this.setChart();
        }
        this.myChart && this.myChart.resize();
    }

    setChart() {
        const myChart = (this.myChart = rendererUtility.renderChart(this.refs.container, 'canvas'));
        const { data, animation } = this.props;
        let yAxis = [],
            legendData = [],
            xAxis = [],
            minValueX = null,
            maxValueX = 0,
            minValueY = null,
            maxValueY = 0;
        if (data) {
            const { dimensions, cycles, metrics } = data;
            if (!cycles.length || !metrics.length) {
                return;
            }
            const cycleObj = this.getCycleData(cycles);
            const metricObj = {};
            metrics.forEach((metric) => {
                if (!metricObj['cycle_' + metric.cycleId]) {
                    metricObj['cycle_' + metric.cycleId] = [];
                }
                let deviations = metricObj['cycle_' + metric.cycleId];
                let limitStyle = {
                    normal: {
                        color: webtop.getGreenColor(),
                    },
                };
                let deviationFlag = true;
                if (cycleObj['cycle_' + metric.cycleId]) {
                    if (metric.flag == 0 || metric.flag == 2) {
                        deviationFlag = false;
                    }
                    if (dimensions.length == 2) {
                        if (dimensions[0].id == metric.dimensionId) {
                            if (!minValueX && minValueX !== 0 && (metric.deviation || metric.deviation === 0)) {
                                minValueX = metric.deviation;
                            }
                            if (deviationFlag) {
                                xAxis.push(metric.deviation);
                                minValueX = metric.deviation > minValueX ? minValueX : metric.deviation;
                                maxValueX = metric.deviation > maxValueX ? metric.deviation : maxValueX;
                            }
                            deviations[0] = metric.deviation;
                            if (metric.flag == 4 || metric.flag == 8) {
                                limitStyle.normal.color = webtop.getGrayColor();
                            }
                        } else if (dimensions[1].id == metric.dimensionId) {
                            if (!minValueY && minValueY !== 0 && (metric.deviation || metric.deviation === 0)) {
                                minValueY = metric.deviation;
                            }
                            if (deviationFlag) {
                                minValueY = metric.deviation > minValueY ? minValueY : metric.deviation;
                                maxValueY = metric.deviation > maxValueY ? metric.deviation : maxValueY;
                            }
                            deviations[1] = metric.deviation;
                            if (metric.flag == 4 || metric.flag == 8) {
                                limitStyle.normal.color = webtop.getGrayColor();
                            }
                        }
                    } else if (dimensions.length == 1) {
                        if (dimensions[0].id != metric.dimensionId) {
                            return;
                        }
                        if (!minValueX && minValueX !== 0 && (metric.deviation || metric.deviation === 0)) {
                            minValueX = metric.deviation;
                            minValueY = metric.deviation;
                        }
                        if (deviationFlag) {
                            xAxis.push(metric.deviation);
                            minValueX = metric.deviation > minValueX ? minValueX : metric.deviation;
                            maxValueX = metric.deviation > maxValueX ? metric.deviation : maxValueX;
                            minValueY = metric.deviation > minValueY ? minValueY : metric.deviation;
                            maxValueY = metric.deviation > maxValueY ? metric.deviation : maxValueY;
                        }
                        deviations[0] = metric.deviation;
                        deviations[1] = metric.deviation;
                        if (metric.flag == 4 || metric.flag == 8) {
                            limitStyle.normal.color = webtop.getGrayColor();
                        }
                    }
                }
                metricObj['cycle_' + metric.cycleId] = deviations;
                if (deviationFlag) {
                    yAxis.push({ value: deviations, itemStyle: limitStyle });
                }
            });
            if (dimensions.length == 1) {
                legendData.push(dimensions[0].name + ':' + dimensions[0].name);
            } else if (dimensions.length == 2) {
                legendData.push(dimensions[0].name + ':' + dimensions[1].name);
            }
        }

        const option = {
            animation: animation,
            tooltip: {
                trigger: 'axis',
            },
            legend: {
                data: legendData,
                orient: 'horizontal',
                left: 'center',
                selectedMode: false,
            },
            grid: {
                left: 5,
                right: 5,
                bottom: 5,
                containLabel: true,
            },
            xAxis: [
                {
                    type: 'value',
                    min: objectUtility.toFixed(minValueX ? minValueX - 0.1 : -0.1, 1),
                    max: objectUtility.toFixed(maxValueX + 0.1, 1),
                    data: xAxis,
                    boundaryGap: true,
                },
            ],
            yAxis: [
                {
                    type: 'value',
                    min: objectUtility.toFixed(minValueY ? minValueY - 0.1 : -0.1, 1),
                    max: objectUtility.toFixed(maxValueY + 0.1, 1),
                    boundaryGap: true,
                },
            ],
            series: [{ name: legendData[0], type: 'scatter', data: yAxis }],
        };

        myChart.setOption(option);
    }

    getCycleData(cycles) {
        const cycleObj = {};
        cycles &&
            cycles.forEach((item) => {
                cycleObj['cycle_' + item.id] = true;
            });
        return cycleObj;
    }
}

module.exports = CorrelationScatterChart;
