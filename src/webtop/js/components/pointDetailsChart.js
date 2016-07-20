/**
 * Created by Administrator on 2016-7-20.
 */
import React, {Component, ProTypes} from  'react';
import echarts, {line, bar} from 'echarts';
import {message} from 'antd';

class PointDetailsChart extends Component {

    render(){
        const {style} = this.props;
        return <div ref="container" style={style}></div>
    }

    componentWillUpdate(nextProps,nextState) {
        const {metrics,chartType,animation,lang} = nextProps;
        let isUpdateChart = metrics != this.props.metrics ||
            chartType != this.props.chartType;
        const myChart = echarts.init(this.refs.container);
        let xAxis = [], yAxis = [], utAxis = [], ltAxis = [], usAxis = [], lsAxis = [], urAxis = [], lrAxis = [];
        let title = '';
        if(isUpdateChart && metrics){
            metrics.forEach(metric=> {
                let isTrendSet = Boolean(metric.trendUpper && metric.trendLower),
                    isSpecSet = Boolean(metric.specUpper && metric.specLower),
                    isRejectSet = Boolean(metric.rejectUpper && metric.rejectLower);

                var barColor = 'red', value = metric.deviation;
                if (isTrendSet && !isSpecSet && !isRejectSet) {
                    if (metric.trendLower <= value && value <= metric.trendUpper) {
                        barColor = '#00B550';
                    }
                }
                if (!isTrendSet && isSpecSet && !isRejectSet) {
                    if (metric.specLower <= value && value <= metric.specUpper) {
                        barColor = '#00B550';
                    }
                }
                if (!isTrendSet && !isSpecSet && isRejectSet) {
                    if (metric.rejectLower <= value && value <= metric.rejectUpper) {
                        barColor = '#00B550';
                    }
                    else {
                        barColor = 'fuchsia';
                    }
                }
                if (isTrendSet && isSpecSet && !isRejectSet) {
                    if (metric.specLower < metric.trendLower && metric.specUpper > metric.trendUpper) {
                        if (metric.trendLower <= value && value <= metric.trendUpper) {
                            barColor = '#00B550';
                        }
                        else if (metric.specLower <= value && value <= metric.specUpper) {
                            barColor = '#FAC200';
                        }
                    }
                    else {
                        if (metric.specLower <= value && value <= metric.specUpper) {
                            barColor = '#00B550';
                        }
                        else if (metric.trendLower <= value && value <= metric.trendUpper) {
                            barColor = '#FAC200';
                        }
                    }
                }
                if (isTrendSet && !isSpecSet && isRejectSet) {
                    if (metric.trendLower <= value && value <= metric.trendUpper) {
                        barColor = '#00B550';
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
                        barColor = '#00B550';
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
                            barColor = '#00B550';
                        }
                        else if (metric.specLower <= value && value <= metric.specUpper) {
                            barColor = '#FAC200';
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
                            barColor = '#00B550';
                        }
                        else if (metric.trendLower <= value && value <= metric.trendUpper) {
                            barColor = '#FAC200';
                        }
                        else if (metric.rejectLower <= value && value <= metric.rejectUpper) {
                            barColor = 'red';
                        }
                        else {
                            barColor = 'fuchsia';
                        }
                    }
                }
                if (metric.flag == "Abandoned") {
                    barColor = "gray";
                }
                xAxis.push(metric.code + "/" + metric.time);

                //if ((metric && metric.value)) {
                //    yAxis.push({
                //        value: metric.value, itemStyle: {
                //            normal: {
                //                color: barColor
                //            }
                //        },
                //        metric: metric
                //    });
                //    utAxis.push({
                //        value: metric.trendUpper + metric.theoreticalValue,
                //        itemStyle: {normal: {color: '#00B550'}}
                //    });
                //    ltAxis.push({
                //        value: metric.trendLower + metric.theoreticalValue,
                //        itemStyle: {normal: {color: '#00B550'}}
                //    });
                //    usAxis.push({
                //        value: metric.specUpper + metric.theoreticalValue,
                //        itemStyle: {normal: {color: '#FAC200'}}
                //    });
                //    lsAxis.push({
                //        value: metric.specLower + metric.theoreticalValue,
                //        itemStyle: {normal: {color: '#FAC200'}}
                //    });
                //    urAxis.push({value: metric.rejectUpper + metric.theoreticalValue, itemStyle: {normal: {color: 'red'}}});
                //    lrAxis.push({value: metric.rejectLower + metric.theoreticalValue, itemStyle: {normal: {color: 'red'}}});
                //    title = lang.measured;
                //}
                if(metric && metric.deviation) {
                    yAxis.push({
                        value: metric.deviation,
                        itemStyle: {
                            normal: {
                                color: barColor
                            }
                        },
                        metric: metric
                    });
                    utAxis.push({value: metric.trendUpper, itemStyle: {normal: {color: '#00B550'}}});
                    ltAxis.push({value: metric.trendLower, itemStyle: {normal: {color: '#00B550'}}});
                    usAxis.push({value: metric.specUpper, itemStyle: {normal: {color: '#FAC200'}}});
                    lsAxis.push({value: metric.specLower, itemStyle: {normal: {color: '#FAC200'}}});
                    urAxis.push({value: metric.rejectUpper, itemStyle: {normal: {color: 'red'}}});
                    lrAxis.push({value: metric.rejectLower, itemStyle: {normal: {color: 'red'}}});
                    title = lang.deviation;
                }
            });
        }

        const option = {
            animation: animation,
            tooltip: {
                trigger: 'axis'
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

module.exports = PointDetailsChart;