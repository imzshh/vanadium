/**
 * Created by Administrator on 2016-7-13.
 */
import React, { Component } from 'react';
import * as chartUtility from '../utilities/chartUtility';
import * as objectUtility from '../utilities/objectUtility';
import * as reduxUtility from '../utilities/reduxUtility';
import * as rendererUtility from '../utilities/rendererUtility';
import * as webtop from '../utilities/webtopUtility';
import DateTime from '../utilities/DateTime';
import { Spin } from 'antd';

class ComparisonOfActivityChart extends Component {
    render() {
        return <div ref="container" style={{ height: 300, overflow: 'hidden' }}></div>;
    }

    componentDidMount() {
        this.setChartOption();
        this.handleWindowResizeListenEvent = () => {
            const myChart = this.myChart;
            if (myChart) {
                myChart.resize();
            }
        };
        webtop.addEventHandler('resize', this.handleWindowResizeListenEvent);
    }

    componentDidUpdate(nextProps, nextState) {
        let isUpdateChart = nextProps.data != this.props.data || nextProps.chartType == this.props.chartType;
        if (isUpdateChart) {
            this.setChartOption();
        }
    }

    componentWillUnmount() {
        if (this.handleWindowResizeListenEvent && typeof this.handleWindowResizeListenEvent === 'function') {
            webtop.removeEventHandler('resize', this.handleWindowResizeListenEvent);
        }
    }

    setChartOption() {
        const myChart = (this.myChart = rendererUtility.renderChart(this.refs.container, 'canvas'));
        const { animation, data, chartType, isShowNullValue, lang } = this.props;
        let series = [],
            xAxis = [],
            isActivity = false;
        let maxValue = null;
        let minValue = null;
        if (data) {
            const { activity, metricSet } = data;
            const { detail } = activity || {};
            if (!metricSet) {
                return;
            }
            const { dimensions, cycles, metrics } = metricSet;
            if (!dimensions.length || !cycles.length || !metrics.length) {
                return;
            }
            const isNextSampleCode = this.isNextSampleCodeInCycles(cycles, detail.nextSampleCode);
            const cycleObj = this.getCycleData(cycles);
            const dimensionObj = this.getDimensionData(dimensions, metrics);
            let dimensionSeries = [],
                activitySeries = [],
                limitSeries = [];
            metrics.forEach((metric, index) => {
                let limitStyle = {
                    normal: {
                        color: webtop.getGreenColor(),
                    },
                };
                const currentCycle = cycleObj['cycle_' + metric.cycleId];
                if (currentCycle) {
                    if (isNextSampleCode) {
                        if (!isActivity) {
                            isActivity = true;
                            let activityDate = activity.occurredAt ? DateTime.parse(activity.occurredAt).toString() : '';
                            activitySeries.push(0);
                            activitySeries.push('');
                            dimensionSeries.push('');
                            xAxis.push(activity.title + ' / ' + activityDate);
                        } else {
                            activitySeries.push('');
                        }
                    } else {
                        let time1 = new Date(currentCycle.startedAt);
                        let time2 = new Date(activity.occurredAt);
                        if (time2 < time1 && !isActivity) {
                            isActivity = true;
                            let activityDate = activity.occurredAt ? DateTime.parse(activity.occurredAt).toString() : '';
                            activitySeries.push(0);
                            activitySeries.push('');
                            dimensionSeries.push('');
                            xAxis.push(activity.title + ' / ' + activityDate);
                        } else {
                            activitySeries.push('');
                        }
                    }
                    xAxis.push(currentCycle.code + ' / ' + currentCycle.date);
                    const currentDimension = dimensionObj['dimension_' + metric.dimensionId];
                    if (index == 0) {
                        const tolerance = chartUtility.getMeasuredValueMaxOrMin(currentDimension.tolerance, 'deviation');
                        maxValue = tolerance.maxValue || 0;
                        minValue = tolerance.minValue || 0;
                    }
                    if (currentDimension) {
                        limitSeries = currentDimension.limitSeries;
                        let deviationValue = metric.deviation;
                        if (metric.flag == 1 || metric.flag == 4 || metric.flag == 8) {
                            if (deviationValue != null || isShowNullValue) {
                                if (deviationValue != null) {
                                    if (maxValue != null) {
                                        maxValue = maxValue > deviationValue ? maxValue : deviationValue;
                                    } else {
                                        maxValue = deviationValue;
                                    }
                                    if (minValue != null) {
                                        minValue = minValue < deviationValue ? minValue : deviationValue;
                                    } else {
                                        minValue = deviationValue;
                                    }
                                }
                                limitStyle.normal.color = chartUtility.getMeasuredValueDisplayColor(currentDimension.tolerance, deviationValue);
                                if (metric.flag == 4 || metric.flag == 8) {
                                    limitStyle.normal.color = webtop.getGrayColor();
                                }
                                dimensionSeries.push({ value: deviationValue, itemStyle: limitStyle });
                            }
                        } else {
                            if (isShowNullValue) {
                                limitStyle.normal.color = webtop.getGreenColor();
                                dimensionSeries.push({ value: '', itemStyle: limitStyle });
                            }
                        }
                    }
                }
            });
            maxValue = maxValue != null ? objectUtility.toFixed(maxValue + 0.1, 2) : 0.1;
            minValue = maxValue != null ? objectUtility.toFixed(minValue - 0.1, 2) : -0.1;
            if (!isActivity && activity) {
                let activityDate = activity.occurredAt ? DateTime.parse(activity.occurredAt).toString() : '';
                activitySeries.push(0);
                dimensionSeries.push('');
                let title = activity.title;
                if (detail && detail.nextSampleCode) {
                    title = detail.nextSampleCode;
                }
                xAxis.push(title + ' / ' + activityDate);
            }
            let dimensionObjSeries = {
                name: lang.deviation,
                type: chartType,
                data: dimensionSeries,
            };
            series.push(dimensionObjSeries);
            series = series.concat(limitSeries);
            if (activity) {
                let activityObj = {
                    type: 'line',
                    symbol: 'circle',
                    stack: 'activity',
                    symbolSize: 10,
                    showAllSymbol: true,
                    tooltip: {
                        show: false,
                        trigger: 'item',
                        formatter: null,
                    },
                    data: activitySeries,
                    itemStyle: { normal: { color: webtop.getRedColor() } },
                };
                series.push(activityObj);
            }
        }

        const hasChartData = xAxis.length;
        const option = {
            animation: animation,
            tooltip: {
                trigger: 'axis',
                confine: true,
            },
            grid: {
                top: 10,
                left: 5,
                right: 5,
                bottom: 5,
                containLabel: true,
            },
            xAxis: {
                type: 'category',
                show: false,
                data: xAxis,
            },
            yAxis: {
                type: 'value',
                min: hasChartData ? minValue : -1,
                max: hasChartData ? maxValue : 1,
            },
            series: series,
        };

        myChart.setOption(option);
        const { onClick } = this.props;
        if (onClick) {
            myChart.on('click', function (value) {
                if (value.seriesType == 'line') {
                    let obj = {
                        visible: true,
                    };
                    if (data) {
                        obj.activity = data.activity;
                    }
                    onClick(obj);
                }
            });
        }
    }

    isNextSampleCodeInCycles(cycles, nextCode) {
        let isNextSampleCodeInCycles = false;
        if (!cycles || !cycles.length || !nextCode) {
            return isNextSampleCodeInCycles;
        }
        cycles.forEach((cycle) => {
            if (cycle.code == nextCode) {
                isNextSampleCodeInCycles = true;
            }
        });
        return isNextSampleCodeInCycles;
    }

    getCycleData(cycles) {
        const cycleObj = {};
        cycles &&
            cycles.forEach((item) => {
                let date = item.startedAt ? DateTime.parse(item.startedAt).toString() : '';
                cycleObj['cycle_' + item.id] = {
                    startedAt: item.startedAt,
                    date: date,
                    code: item.code,
                };
            });
        return cycleObj;
    }

    getDimensionData(dimensions, metrics) {
        const dimensionObj = {};
        dimensions &&
            dimensions.forEach((dimension) => {
                const tolerances = dimension.tolerances;
                const limitSeries = [];
                let ur = '',
                    lr = '',
                    ut = '',
                    lt = '',
                    us = '',
                    ls = '';
                let toleranceValues = {};
                tolerances.forEach((tolerance) => {
                    toleranceValues[tolerance.code] = tolerance.value;
                    if (tolerance.code == 'Nominal') {
                        return;
                    }
                    let lineObj = {
                        symbol: 'none',
                        type: 'line',
                        data: [],
                        itemStyle: { normal: { color: webtop.getGreenColor(), lineStyle: { width: 1 } } },
                    };
                    if (tolerance.code == 'TrendUpper') {
                        lineObj.name = 'ut';
                        ut = tolerance.value;
                    } else if (tolerance.code == 'TrendLower') {
                        lineObj.name = 'lt';
                        lt = tolerance.value;
                    } else if (tolerance.code == 'SpecUpper') {
                        lineObj.name = 'us';
                        lineObj.itemStyle.normal.color = webtop.getYellowColor();
                        us = tolerance.value;
                    } else if (tolerance.code == 'SpecLower') {
                        lineObj.name = 'ls';
                        lineObj.itemStyle.normal.color = webtop.getYellowColor();
                        ls = tolerance.value;
                    } else if (tolerance.code == 'RejectUpper') {
                        lineObj.name = 'ur';
                        lineObj.itemStyle.normal.color = webtop.getRedColor();
                        ur = tolerance.value;
                    } else if (tolerance.code == 'RejectLower') {
                        lineObj.name = 'lr';
                        lineObj.itemStyle.normal.color = webtop.getRedColor();
                        lr = tolerance.value;
                    } else {
                        return;
                    }
                    const metricsLength = metrics ? metrics.length + 1 : 0;
                    for (let i = 0; i < metricsLength; i++) {
                        if (lineObj.name == 'ut') {
                            lineObj.data.push(ut);
                        } else if (lineObj.name == 'lt') {
                            lineObj.data.push(lt);
                        } else if (lineObj.name == 'us') {
                            lineObj.data.push(us);
                        } else if (lineObj.name == 'ls') {
                            lineObj.data.push(ls);
                        } else if (lineObj.name == 'ur') {
                            lineObj.data.push(ur);
                        } else if (lineObj.name == 'lr') {
                            lineObj.data.push(lr);
                        }
                    }
                    limitSeries.push(lineObj);
                });
                dimensionObj['dimension_' + dimension.id] = {
                    limitSeries: limitSeries,
                    tolerance: toleranceValues,
                    ur,
                    lr,
                    us,
                    ls,
                    ut,
                    lt,
                };
            });

        return dimensionObj;
    }
}

export default reduxUtility.connectComponent({
    component: ComparisonOfActivityChart,
    stateProps: ['lang'],
    actionProps: [],
});
