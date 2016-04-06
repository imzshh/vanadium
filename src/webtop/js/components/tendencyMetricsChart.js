/**
 * Created by jianglei on 2016/3/31.
 */
import React, {Component, PropTypes} from 'react';
import echarts, {line, bar} from 'echarts'
class TendencyMetricChartPage extends Component {
    render() {
        return <div ref="container" style={{height:300}}></div>
    }

    componentDidUpdate() {
        const {metrics, chartType, valueType, showNullValue, lang} = this.props;
        const myChart = echarts.init(this.refs.container);
        var yAxis = [];
        metrics.forEach(metric=> {
            let isTrendSet = Boolean(metric.trendUpper && metric.trendLower),
                isSpecSet = Boolean(metric.specUpper && metric.specLower),
                isRejectSet = Boolean(metric.rejectUpper && metric.rejectLower);

            var barColor = 'red', value = metric.deviation;
            if (isTrendSet && !isSpecSet && !isRejectSet) {
                if (metric.trendLower <= value && value <= metric.trendUpper) {
                    barColor = 'green';
                }
            }
            if (!isTrendSet && isSpecSet && !isRejectSet) {
                if (metric.specLower <= value && value <= metric.specUpper) {
                    barColor = 'green';
                }
            }
            if (!isTrendSet && !isSpecSet && isRejectSet) {
                if (metric.rejectLower <= value && value <= metric.rejectUpper) {
                    barColor = 'green';
                }
                else {
                    barColor = 'fuchsia';
                }
            }
            if (isTrendSet && isSpecSet && !isRejectSet) {
                if (metric.specLower < metric.trendLower && metric.specUpper > metric.trendUpper) {
                    if (metric.trendLower <= value && value <= metric.trendUpper) {
                        barColor = 'green';
                    }
                    else if (metric.specLower <= value && value <= metric.specUpper) {
                        barColor = 'yellow';
                    }
                }
                else {
                    if (metric.specLower <= value && value <= metric.specUpper) {
                        barColor = 'green';
                    }
                    else if (metric.trendLower <= value && value <= metric.trendUpper) {
                        barColor = 'yellow';
                    }
                }
            }
            if (isTrendSet && !isSpecSet && isRejectSet) {
                if (metric.trendLower <= value && value <= metric.trendUpper) {
                    barColor = 'green';
                }
                else if (metric.rejectLower <= value && value <= metric.rejectUpper) {
                    barColor = 'red';
                }
                else {
                    barColor = 'fuchsia';
                }
            }
            if (!isTrendSet && isSpecSet && isRejectSet) {
                if (metric.specLower <= value && value <= metric.specUpper) {
                    barColor = 'green';
                }
                else if (metric.rejectLower <= value && value <= metric.rejectUpper) {
                    barColor = 'red';
                }
                else {
                    barColor = 'fuchsia';
                }
            }
            if (isTrendSet && isSpecSet && isRejectSet) {
                if (metric.specLower < metric.trendLower && metric.specUpper > metric.trendUpper) {
                    if (metric.trendLower <= value && value <= metric.trendUpper) {
                        barColor = 'green';
                    }
                    else if (metric.specLower <= value && value <= metric.specUpper) {
                        barColor = 'yellow';
                    }
                    else if (metric.rejectLower <= value && value <= metric.rejectUpper) {
                        barColor = 'red';
                    }
                    else {
                        barColor = 'fuchsia';
                    }
                }
                else {
                    if (metric.specLower <= value && value <= metric.specUpper) {
                        barColor = 'green';
                    }
                    else if (metric.trendLower <= value && value <= metric.trendUpper) {
                        barColor = 'yellow';
                    }
                    else if (metric.rejectLower <= value && value <= metric.rejectUpper) {
                        barColor = 'red';
                    }
                    else {
                        barColor = 'fuchsia';
                    }
                }
            }

            if (valueType == 'measured' && ((metric && metric.value) || showNullValue)) {
                yAxis.push({
                    value: metric.value, itemStyle: {
                        normal: {
                            color: barColor,
                        }
                    },
                    metric: metric,
                })
            }
            if (valueType == 'deviation' && ((metric && metric.deviation) || showNullValue)) {
                yAxis.push({
                    value: metric.deviation,
                    itemStyle: {
                        normal: {
                            color: barColor,
                        }
                    },
                    metric: metric,
                })
            }
        });

        const option = {
            tooltip: {
                trigger: 'axis',
                formatter: function (params, ticket, callback) {
                    let code = params[0].data.metric.code,
                        time = params[0].data.metric.time,
                        ut = params[0].data.metric.trendUpper,
                        lt = params[0].data.metric.trendLower,
                        us = params[0].data.metric.specUpper,
                        ls = params[0].data.metric.specLower,
                        ur = params[0].data.metric.rejectUpper,
                        lr = params[0].data.metric.rejectLower,
                        value = params[0].data.metric.value,
                        deviation = params[0].data.metric.deviation;
                    return `${code}-${time.toString()}<br/>value:${value}<br/>deviation:${deviation}<br/>ut:${ut}<br/>lt:${lt}<br/>us:${us}<br/>ls:${ls}<br/>ur:${ur}<br/>lr:${lr}<br/>`;
                }
            },
            grid: {
                containLabel: true
            },
            xAxis: {
                type: 'category',
                boundaryGap: false,
                data: []
            },
            yAxis: {
                type: 'value',
                scale: true
            },
            series: [
                {
                    name: '趋势图',
                    type: chartType,
                    stack: '总量',
                    data: yAxis
                },
                {
                    name: '邮件营销',
                    type: 'line',
                    stack: '总量',
                    data: []
                },
            ]
        };
        myChart.setOption(option);
    }
}
module.exports = TendencyMetricChartPage;