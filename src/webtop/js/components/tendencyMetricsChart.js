/**
 * Created by jianglei on 2016/3/31.
 */
import React, {Component, PropTypes} from 'react';
import * as webtop from '../utilities/webtopUtility';
import echarts, {line, bar} from 'echarts';
import {Spin} from 'antd';

class TendencyMetricChart extends Component {
    render() {
        const {metricSet,lang,style} = this.props;
        if(!metricSet){
            return (
                <div className='v-init-loading'>
                    {lang.pleaseWaitLoadingData} <Spin />
                </div>
            )
        }
        let containerStyle = {
            height: 'calc(100vh - 337px)',
            minHeight: 300
        };
        if(style){
            containerStyle = Object.assign({},containerStyle,style);
        }
        return <div ref="container" style={containerStyle} onClick={this.handleViewTendencyMetricChartClick.bind(this)}></div>
    }

    handleViewTendencyMetricChartClick(e){
        const {onClick} = this.props;
        if(onClick){
            onClick(e);
        }
    }

    componentDidMount(){
        this.setChart();
        this.handleWindowResizeListenEvent = () => {
            const myChart = this.myChart;
            if(myChart){
                myChart.resize();
            }
        };
        webtop.addEventHandler('resize',this.handleWindowResizeListenEvent);
    }

    componentWillUnmount(){
        if(this.handleWindowResizeListenEvent && typeof this.handleWindowResizeListenEvent === 'function'){
            webtop.removeEventHandler('resize',this.handleWindowResizeListenEvent);
        }
    }

    componentDidUpdate(nextProps) {
        const isUpdateChart = nextProps.metricSet != this.props.metricSet
            || nextProps.chartType != this.props.chartType
            || nextProps.valueType != this.props.valueType
            || nextProps.isShowNullValue != this.props.isShowNullValue;
        if(isUpdateChart){
            this.setChart();
        }
    }

    setChart(){
        const {metricSet, chartType, valueType, isShowNullValue, lang,animation,chartSet} = this.props;
        const myChart = this.myChart = echarts.init(this.refs.container);
        let xAxis = [], yAxis = [], utAxis = [], ltAxis = [], usAxis = [], lsAxis = [], urAxis = [], lrAxis = [];
        let title = lang.deviation,maxValue = null,minValue = null;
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
                        maxValue = tolerance.RejectUpper;
                        minValue = tolerance.RejectLower;
                        if(valueType == 'measured'){
                            maxValue = tolerance.RejectUpper + tolerance.Nominal;
                            minValue = tolerance.RejectLower + tolerance.Nominal;
                        }
                    }
                    cycles.forEach(cycle => {
                        let date = cycle.startedAt.substring(0,10) + ' ' + cycle.startedAt.substring(11,19);
                        xAxis.push(`${lang.sampleCode}:${cycle.code}`+ " / " + `${lang.measuringTime}:${date}`);
                        metrics.forEach(metric=> {
                            let isTrendSet = Boolean(tolerance.TrendUpper && tolerance.TrendLower),
                                isSpecSet = Boolean(tolerance.SpecUpper && tolerance.SpecLower),
                                isRejectSet = Boolean(tolerance.RejectUpper && tolerance.RejectLower);

                            var barColor = webtop.getRedColor(), value = metric.deviation;
                            if (isTrendSet && !isSpecSet && !isRejectSet) {
                                if (tolerance.TrendLower <= value && value <= tolerance.TrendUpper) {
                                    barColor = webtop.getGreenColor();
                                }
                            }
                            if (!isTrendSet && isSpecSet && !isRejectSet) {
                                if (tolerance.SpecLower <= value && value <= tolerance.SpecUpper) {
                                    barColor = webtop.getGreenColor();
                                }
                            }
                            if (!isTrendSet && !isSpecSet && isRejectSet) {
                                if (tolerance.RejectLower <= value && value <= tolerance.RejectUpper) {
                                    barColor = webtop.getGreenColor();
                                }
                                else {
                                    barColor = webtop.getFuchsiaColor();
                                }
                            }
                            if (isTrendSet && isSpecSet && !isRejectSet) {
                                if (tolerance.SpecLower < tolerance.TrendLower && tolerance.SpecUpper > tolerance.TrendUpper) {
                                    if (tolerance.TrendLower <= value && value <= tolerance.TrendUpper) {
                                        barColor = webtop.getGreenColor();
                                    }
                                    else if (tolerance.SpecLower <= value && value <= tolerance.SpecUpper) {
                                        barColor = webtop.getYellowColor();
                                    }
                                }
                                else {
                                    if (tolerance.SpecLower <= value && value <= tolerance.SpecUpper) {
                                        barColor = webtop.getGreenColor();
                                    }
                                    else if (tolerance.TrendLower <= value && value <= tolerance.TrendUpper) {
                                        barColor = webtop.getYellowColor();
                                    }
                                }
                            }
                            if (isTrendSet && !isSpecSet && isRejectSet) {
                                if (tolerance.TrendLower <= value && value <= tolerance.TrendUpper) {
                                    barColor = webtop.getGreenColor();
                                }
                                else if (tolerance.RejectLower <= value && value <= tolerance.RejectUpper) {
                                    barColor = webtop.getRedColor();
                                }
                                else {
                                    barColor = webtop.getFuchsiaColor();
                                }
                            }
                            if (!isTrendSet && isSpecSet && isRejectSet) {
                                if (tolerance.SpecLower <= value && value <= tolerance.SpecUpper) {
                                    barColor = webtop.getGreenColor();
                                }
                                else if (tolerance.RejectLower <= value && value <= tolerance.RejectUpper) {
                                    barColor = webtop.getRedColor();
                                }
                                else {
                                    barColor = webtop.getFuchsiaColor();
                                }
                            }
                            if (isTrendSet && isSpecSet && isRejectSet) {
                                if (tolerance.SpecLower < tolerance.TrendLower && tolerance.SpecUpper > tolerance.TrendUpper) {
                                    if (tolerance.TrendLower <= value && value <= tolerance.TrendUpper) {
                                        barColor = webtop.getGreenColor();
                                    }
                                    else if (tolerance.SpecLower <= value && value <= tolerance.SpecUpper) {
                                        barColor = webtop.getYellowColor();
                                    }
                                    else if (tolerance.RejectLower <= value && value <= tolerance.RejectUpper) {
                                        barColor = webtop.getRedColor();
                                    }
                                    else {
                                        barColor = webtop.getFuchsiaColor();
                                    }
                                }
                                else {
                                    if (tolerance.SpecLower <= value && value <= tolerance.SpecUpper) {
                                        barColor = webtop.getGreenColor();
                                    }
                                    else if (tolerance.TrendLower <= value && value <= tolerance.TrendUpper) {
                                        barColor = webtop.getYellowColor();
                                    }
                                    else if (tolerance.RejectLower <= value && value <= tolerance.RejectUpper) {
                                        barColor = webtop.getRedColor();
                                    }
                                    else {
                                        barColor = webtop.getFuchsiaColor();
                                    }
                                }
                            }
                            if (tolerance.flag == "Abandoned" || metric.flag == 4 || metric.flag == 8) {
                                barColor = webtop.getGrayColor();
                            }
                            if(metric.cycleId == cycle.id && dimension.id == metric.dimensionId){
                                if (valueType == 'measured' && ((metric && metric.actual) || isShowNullValue)) {
                                    let value = '';
                                    if(metric.flag == 1 || metric.flag == 4 || metric.flag == 8){
                                        value = metric.actual;
                                        if(maxValue){
                                            maxValue = maxValue > value ? maxValue : value;
                                        }
                                        if(minValue){
                                            minValue = minValue < value ? minValue : value;
                                        }
                                    }
                                    yAxis.push({
                                        value: value, itemStyle: {
                                            normal: {
                                                color: barColor,
                                            }
                                        },
                                        metric: metric,
                                    });
                                    utAxis.push({value: tolerance.TrendUpper + tolerance.Nominal,itemStyle: {normal: {color: webtop.getGreenColor()}}});
                                    ltAxis.push({value: tolerance.TrendLower + tolerance.Nominal,itemStyle: {normal: {color: webtop.getGreenColor()}}});
                                    usAxis.push({value: tolerance.SpecUpper + tolerance.Nominal,itemStyle: {normal: {color: webtop.getYellowColor()}}});
                                    lsAxis.push({value: tolerance.SpecLower + tolerance.Nominal,itemStyle: {normal: {color: webtop.getYellowColor()}}});
                                    urAxis.push({value: tolerance.RejectUpper + tolerance.Nominal, itemStyle: {normal: {color: webtop.getRedColor()}}});
                                    lrAxis.push({value: tolerance.RejectLower + tolerance.Nominal, itemStyle: {normal: {color: webtop.getRedColor()}}});
                                }
                                else if (valueType == 'deviation' && ((metric && metric.deviation) || isShowNullValue)) {
                                    let deviation = '';
                                    if(metric.flag == 1 || metric.flag == 4 || metric.flag == 8){
                                        deviation = metric.deviation;
                                    }
                                    if(maxValue){
                                        maxValue = maxValue > deviation ? maxValue : deviation;
                                    }
                                    if(minValue){
                                        minValue = minValue < deviation ? minValue : deviation;
                                    }
                                    yAxis.push({
                                        value: deviation,
                                        itemStyle: {
                                            normal: {
                                                color: barColor,
                                            }
                                        },
                                        metric: metric,
                                    });
                                    utAxis.push({value: tolerance.TrendUpper, itemStyle: {normal: {color: webtop.getGreenColor()}}});
                                    ltAxis.push({value: tolerance.TrendLower, itemStyle: {normal: {color: webtop.getGreenColor()}}});
                                    usAxis.push({value: tolerance.SpecUpper, itemStyle: {normal: {color: webtop.getYellowColor()}}});
                                    lsAxis.push({value: tolerance.SpecLower, itemStyle: {normal: {color: webtop.getYellowColor()}}});
                                    urAxis.push({value: tolerance.RejectUpper, itemStyle: {normal: {color: webtop.getRedColor()}}});
                                    lrAxis.push({value: tolerance.RejectLower, itemStyle: {normal: {color: webtop.getRedColor()}}});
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
                show: chartSet && chartSet.tooltip !== undefined ? chartSet.tooltip : true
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
                show: false,
                data: xAxis
            },
            yAxis: {
                type: 'value',
                min: minValue ? Math.floor(minValue) : minValue,
                max: maxValue ? Math.ceil(maxValue) : maxValue
            },
            series: [
                {
                    name: valueType == 'deviation' ? lang.deviation : lang.measured,
                    type: chartType,
                    data: yAxis,
                    symbol: 'circle',
                    showAllSymbol: true,
                    symbolSize: 6,
                    lineStyle: {normal: {color: webtop.getGrayColor(),width: 1}}
                },
                {
                    name: 'ut',
                    type: 'line',
                    data: utAxis,
                    symbolSize: 0,
                    lineStyle: {normal: {color: webtop.getGreenColor(), width: 1}}
                },
                {
                    name: 'lt',
                    type: 'line',
                    data: ltAxis,
                    symbolSize: 0,
                    lineStyle: {normal: {color: webtop.getGreenColor(), width: 1}}
                },
                {
                    name: 'us',
                    type: 'line',
                    data: usAxis,
                    symbolSize: 0,
                    lineStyle: {normal: {color: webtop.getYellowColor(), width: 1}}
                },
                {
                    name: 'ls',
                    type: 'line',
                    data: lsAxis,
                    symbolSize: 0,
                    lineStyle: {normal: {color: webtop.getYellowColor(), width: 1}}
                },
                {
                    name: 'ur',
                    type: 'line',
                    data: urAxis,
                    symbolSize: 0,
                    lineStyle: {normal: {color: webtop.getRedColor(), width: 1}}
                },
                {
                    name: 'lr',
                    type: 'line',
                    data: lrAxis,
                    symbolSize: 0,
                    lineStyle: {normal: {color: webtop.getRedColor(), width: 1}}
                }
            ]
        };
        myChart.setOption(option);
    }
}
module.exports = TendencyMetricChart;