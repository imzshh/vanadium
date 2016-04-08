/**
 * Created by jianglei on 2016/3/31.
 */
import React, {Component, PropTypes} from 'react';
import echarts, {line, bar} from 'echarts'
class TendencyMetricChart extends Component {
    render() {
        return <div ref="container" style={{height:600}}></div>
    }

    shouldComponentUpdate(nextProps, nextState) {
        return nextProps.metrics !== this.props.metrics
            || nextProps.chartType != this.props.chartType
            || nextProps.valueType != this.props.valueType
            || nextProps.isShowNullValue != this.props.isShowNullValue
            || nextProps.lang != this.props.lang;
    }

    componentDidUpdate() {
        const {metrics, chartType, valueType, isShowNullValue, lang} = this.props;
        const myChart = echarts.init(this.refs.container);
        var xAxis = [], yAxis = [], utAxis = [], ltAxis = [], usAxis = [], lsAxis = [], urAxis = [], lrAxis = [];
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


            xAxis.push(metric.code);
            if (valueType == 'measured' && ((metric && metric.value) || isShowNullValue)) {
                yAxis.push({
                    value: metric.value, itemStyle: {
                        normal: {
                            color: barColor,
                        }
                    },
                    metric: metric,
                });
                utAxis.push(metric.trendUpper + metric.theoreticalValue);
                ltAxis.push(metric.trendLower + metric.theoreticalValue);
                usAxis.push(metric.specUpper + metric.theoreticalValue);
                lsAxis.push(metric.specLower + metric.theoreticalValue);
                urAxis.push(metric.rejectUpper + metric.theoreticalValue);
                lrAxis.push(metric.rejectLower + metric.theoreticalValue);
            }
            else if (valueType == 'deviation' && ((metric && metric.deviation) || isShowNullValue)) {
                yAxis.push({
                    value: metric.deviation,
                    itemStyle: {
                        normal: {
                            color: barColor,
                        }
                    },
                    metric: metric,
                });
                utAxis.push(metric.trendUpper);
                ltAxis.push(metric.trendLower);
                usAxis.push(metric.specUpper);
                lsAxis.push(metric.specLower);
                urAxis.push(metric.rejectUpper);
                lrAxis.push(metric.rejectLower);
            } else {
                //yAxis.push({});
            }
        });

        const option = {
            tooltip: {
                trigger: 'axis',
            },
            grid: {
                top: '1%',
                left: '1%',
                right: '1%',
                bottom: '1%',
                containLabel: true
            },
            xAxis: {
                type: 'category',
                boundaryGap: false,
                data: xAxis
            },
            yAxis: {
                type: 'value',
                scale: 'true'
            },
            series: [
                {
                    name: '趋势图',
                    type: chartType,
                    stack: 'tendenc1',
                    data: yAxis
                },
                {
                    name: 'ut',
                    type: 'line',
                    stack: 'ut',
                    data: utAxis
                },
                {
                    name: 'lt',
                    type: 'line',
                    stack: 'lt',
                    data: ltAxis
                },
                {
                    name: 'us',
                    type: 'line',
                    stack: 'us',
                    data: usAxis
                },
                {
                    name: 'ls',
                    type: 'line',
                    stack: 'ls',
                    data: lsAxis
                },
                {
                    name: 'ur',
                    type: 'line',
                    stack: 'ur',
                    data: urAxis
                },
                {
                    name: 'lr',
                    type: 'line',
                    stack: 'lr',
                    data: lrAxis
                },
            ]
        };
        myChart.setOption(option);
    }
}
module.exports = TendencyMetricChart;