/**
 * Created by jianglei on 2016/3/31.
 */
import React, {Component, PropTypes} from 'react';
import echarts, {line, bar} from 'echarts';
import {Spin} from 'antd';

class TendencyMetricChart extends Component {
    render() {
        const {metricSet,lang} = this.props;
        if(!metricSet){
            return (
                <div className='v-init-loading'>
                    {lang.pleaseWaitLoadingData} <Spin />
                </div>
            )
        }
        const containerStyle = {
            height: 'calc(100vh - 337px)',
            minHeight: 300
        };
        return <div ref="container" style={containerStyle}></div>
    }

    shouldComponentUpdate(nextProps, nextState) {
        return nextProps.metricSet !== this.props.metricSet
            || nextProps.chartType != this.props.chartType
            || nextProps.valueType != this.props.valueType
            || nextProps.isShowNullValue != this.props.isShowNullValue
            || nextProps.lang != this.props.lang;
    }

    componentDidUpdate() {
        const {metricSet, chartType, valueType, isShowNullValue, lang,animation} = this.props;
        const myChart = echarts.init(this.refs.container);
        window.addEventListener('resize', function () {
            myChart.resize();
        });
        let xAxis = [], yAxis = [], utAxis = [], ltAxis = [], usAxis = [], lsAxis = [], urAxis = [], lrAxis = [];
        let title = '';
        if(metricSet){
            const {metrics,dimensions,cycles} = metricSet;
            if(metrics && dimensions){
                dimensions.forEach(dimension => {
                    const {statistic,tolerances} = dimension;
                    let tolerance =  {};
                    if(tolerances){
                        tolerances.forEach(item => {
                            tolerance[item.code] = item.value;
                        });
                    }
                    cycles.forEach(cycle => {
                        let date = cycle.startedAt.substring(0,10) + ' ' + cycle.startedAt.substring(11,19);
                        xAxis.push(cycle.code + "/" + date);
                        metrics.forEach(metric=> {
                            let isTrendSet = Boolean(tolerance.TrendUpper && tolerance.TrendLower),
                                isSpecSet = Boolean(tolerance.SpecUpper && tolerance.SpecLower),
                                isRejectSet = Boolean(tolerance.RejectUpper && tolerance.RejectLower);

                            var barColor = 'red', value = metric.deviation;
                            if (isTrendSet && !isSpecSet && !isRejectSet) {
                                if (tolerance.TrendLower <= value && value <= tolerance.TrendUpper) {
                                    barColor = '#00B550';
                                }
                            }
                            if (!isTrendSet && isSpecSet && !isRejectSet) {
                                if (tolerance.SpecLower <= value && value <= tolerance.SpecUpper) {
                                    barColor = '#00B550';
                                }
                            }
                            if (!isTrendSet && !isSpecSet && isRejectSet) {
                                if (tolerance.RejectLower <= value && value <= tolerance.RejectUpper) {
                                    barColor = '#00B550';
                                }
                                else {
                                    barColor = 'fuchsia';
                                }
                            }
                            if (isTrendSet && isSpecSet && !isRejectSet) {
                                if (tolerance.SpecLower < tolerance.TrendLower && tolerance.SpecUpper > tolerance.TrendUpper) {
                                    if (tolerance.TrendLower <= value && value <= tolerance.TrendUpper) {
                                        barColor = '#00B550';
                                    }
                                    else if (tolerance.SpecLower <= value && value <= tolerance.SpecUpper) {
                                        barColor = '#FAC200';
                                    }
                                }
                                else {
                                    if (tolerance.SpecLower <= value && value <= tolerance.SpecUpper) {
                                        barColor = '#00B550';
                                    }
                                    else if (tolerance.TrendLower <= value && value <= tolerance.TrendUpper) {
                                        barColor = '#FAC200';
                                    }
                                }
                            }
                            if (isTrendSet && !isSpecSet && isRejectSet) {
                                if (tolerance.TrendLower <= value && value <= tolerance.TrendUpper) {
                                    barColor = '#00B550';
                                }
                                else if (tolerance.RejectLower <= value && value <= tolerance.RejectUpper) {
                                    barColor = 'red';
                                }
                                else {
                                    barColor = 'fuchsia';
                                }
                            }
                            if (!isTrendSet && isSpecSet && isRejectSet) {
                                if (tolerance.SpecLower <= value && value <= tolerance.SpecUpper) {
                                    barColor = '#00B550';
                                }
                                else if (tolerance.RejectLower <= value && value <= tolerance.RejectUpper) {
                                    barColor = 'red';
                                }
                                else {
                                    barColor = 'fuchsia';
                                }
                            }
                            if (isTrendSet && isSpecSet && isRejectSet) {
                                if (tolerance.SpecLower < tolerance.TrendLower && tolerance.SpecUpper > tolerance.TrendUpper) {
                                    if (tolerance.TrendLower <= value && value <= tolerance.TrendUpper) {
                                        barColor = '#00B550';
                                    }
                                    else if (tolerance.SpecLower <= value && value <= tolerance.SpecUpper) {
                                        barColor = '#FAC200';
                                    }
                                    else if (tolerance.RejectLower <= value && value <= tolerance.RejectUpper) {
                                        barColor = 'red';
                                    }
                                    else {
                                        barColor = 'fuchsia';
                                    }
                                }
                                else {
                                    if (tolerance.SpecLower <= value && value <= tolerance.SpecUpper) {
                                        barColor = '#00B550';
                                    }
                                    else if (tolerance.TrendLower <= value && value <= tolerance.TrendUpper) {
                                        barColor = '#FAC200';
                                    }
                                    else if (tolerance.RejectLower <= value && value <= tolerance.RejectUpper) {
                                        barColor = 'red';
                                    }
                                    else {
                                        barColor = 'fuchsia';
                                    }
                                }
                            }
                            if (tolerance.flag == "Abandoned") {
                                barColor = "gray";
                            }
                            if(metric.flag == 4 || metric.flag == 8){
                                barColor = "gray";
                            }
                            if(metric.cycleId == cycle.id && dimension.id == metric.dimensionId){
                                if (valueType == 'measured' && ((metric && metric.value) || isShowNullValue)) {
                                    yAxis.push({
                                        value: metric.value, itemStyle: {
                                            normal: {
                                                color: barColor,
                                            }
                                        },
                                        metric: metric,
                                    });
                                    utAxis.push({
                                        value: tolerance.TrendUpper + metric.Nominal,
                                        itemStyle: {normal: {color: '#00B550'}},
                                    });
                                    ltAxis.push({
                                        value: tolerance.TrendLower + metric.Nominal,
                                        itemStyle: {normal: {color: '#00B550'}},
                                    });
                                    usAxis.push({
                                        value: tolerance.SpecUpper + metric.Nominal,
                                        itemStyle: {normal: {color: '#FAC200'}}
                                    });
                                    lsAxis.push({
                                        value: tolerance.SpecLower + metric.Nominal,
                                        itemStyle: {normal: {color: '#FAC200'}}
                                    });
                                    urAxis.push({value: tolerance.RejectUpper + metric.Nominal, itemStyle: {normal: {color: 'red'}}});
                                    lrAxis.push({value: tolerance.RejectLower + metric.Nominal, itemStyle: {normal: {color: 'red'}}});
                                    title = lang.measured;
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
                                    utAxis.push({value: tolerance.TrendUpper, itemStyle: {normal: {color: '#00B550'}}});
                                    ltAxis.push({value: tolerance.TrendLower, itemStyle: {normal: {color: '#00B550'}}});
                                    usAxis.push({value: tolerance.SpecUpper, itemStyle: {normal: {color: '#FAC200'}}});
                                    lsAxis.push({value: tolerance.SpecLower, itemStyle: {normal: {color: '#FAC200'}}});
                                    urAxis.push({value: tolerance.RejectUpper, itemStyle: {normal: {color: 'red'}}});
                                    lrAxis.push({value: tolerance.RejectLower, itemStyle: {normal: {color: 'red'}}});
                                    title = lang.deviation;
                                } else {
                                    //yAxis.push({});
                                }
                            }
                        });
                    });
                });
            }
        }

        const option = {
            animation: animation,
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
                data: []
            },
            yAxis: {
                type: 'value'
            },
            series: [
                {
                    name: title,
                    type: chartType,
                    data: yAxis,
                    symbol: 'circle',
                    showAllSymbol: true,
                    symbolSize: 6,
                    lineStyle: {normal: {color: '#000', width: 1}}
                },
                {
                    name: 'ut',
                    type: 'line',
                    data: utAxis,
                    symbolSize: 0,
                    lineStyle: {normal: {color: '#00B550', width: 1}}
                },
                {
                    name: 'lt',
                    type: 'line',
                    data: ltAxis,
                    symbolSize: 0,
                    lineStyle: {normal: {color: '#00B550', width: 1}}
                },
                {
                    name: 'us',
                    type: 'line',
                    data: usAxis,
                    symbolSize: 0,
                    lineStyle: {normal: {color: '#FAC200', width: 1}}
                },
                {
                    name: 'ls',
                    type: 'line',
                    data: lsAxis,
                    symbolSize: 0,
                    lineStyle: {normal: {color: '#FAC200', width: 1}}
                },
                {
                    name: 'ur',
                    type: 'line',
                    data: urAxis,
                    symbolSize: 0,
                    lineStyle: {normal: {color: 'red', width: 1}}
                },
                {
                    name: 'lr',
                    type: 'line',
                    data: lrAxis,
                    symbolSize: 0,
                    lineStyle: {normal: {color: 'red', width: 1}}
                }
            ]
        };
        myChart.setOption(option);
    }
}
module.exports = TendencyMetricChart;