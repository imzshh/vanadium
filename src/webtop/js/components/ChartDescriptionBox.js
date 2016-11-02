/**
 * Created by benyue.liu on 2016/11/2.
 */
import React, {Component, ProTypes} from  'react';
import echarts, {line, bar} from 'echarts';
import * as webtop from '../utilities/webtopUtility';
import * as reduxUtility from '../utilities/reduxUtility';
import {message,Dropdown,Menu} from 'antd';

class ChartDescriptionBox extends Component {

    render(){
        const {style,lang} = this.props;
        let chartStyle = {
            height:400
        };
        if(style) {
            chartStyle = Object.assign({}, chartStyle, style);
        }
        const noDataStyle = {
            height: '100%',
            width: '100%',
            textAlign: 'center',
            paddingTop: '10%'
        };
        return <div ref="container" style={chartStyle} onClick={this.handleViewChartClick.bind(this)}>
                    <div style={noDataStyle}>{lang.noData}</div>
                </div>

    }

    componentDidMount(){
        this.setChart();
    }

    componentDidUpdate(nextProps,nextState) {
        const {data,chartSet} = this.props;
        let isUpdateChart = data != nextProps.data ||
            chartSet != nextProps.chartSet;
        if(isUpdateChart){
            this.setChart();
        }
    }

    handleViewChartClick(e){
        e = e || window.event;
        e.stopPropagation();
        const {data,onClick,chartSet} = this.props;
        if(data && onClick){
            onClick({metricSet:data,chartSet});
        }
    }

    setChart(){
        const {data,animation,chartSet} = this.props;
        const {chartType,isShowNullValue,tooltip} = chartSet || {};
        if(data){
            let series = [],xAxis = [],isShowChart = false,lines = [],chartLineLength = 0;
            let ur = '', lr = '', ut = '', lt = '', us = '', ls = '';
            const {dimensions,cycles,metrics} = data;
            if(!cycles.length || !metrics.length){
                return;
            }
            dimensions.forEach(dimension => {
                let isSetXAxis = true;
                if(xAxis && xAxis.length){
                    isSetXAxis = false;
                }
                if(!lines || !lines.length) {
                    const {tolerances, statistic} = dimension;
                    tolerances.forEach(tolerance => {
                        if (tolerance.code == 'Nominal') {
                            return;
                        }
                        let lineObj = {
                            symbol: 'none',
                            type: 'line',
                            data: [],
                            itemStyle: {normal: {color: webtop.getGreenColor(), lineStyle: {width: 1}}}
                        };
                        if (tolerance.code == 'TrendUpper') {
                            lineObj.name = 'ut';
                            ut = parseFloat(tolerance.value);
                        } else if (tolerance.code == 'TrendLower') {
                            lineObj.name = 'lt';
                            lt = parseFloat(tolerance.value);
                        } else if (tolerance.code == 'SpecUpper') {
                            lineObj.name = 'us';
                            lineObj.itemStyle.normal.color = webtop.getYellowColor();
                            us = parseFloat(tolerance.value);
                        } else if (tolerance.code == 'SpecLower') {
                            lineObj.name = 'ls';
                            lineObj.itemStyle.normal.color = webtop.getYellowColor();
                            ls = parseFloat(tolerance.value);
                        } else if (tolerance.code == 'RejectUpper') {
                            lineObj.name = 'ur';
                            lineObj.itemStyle.normal.color = webtop.getRedColor();
                            ur = parseFloat(tolerance.value);
                        } else if (tolerance.code == 'RejectLower') {
                            lineObj.name = 'lr';
                            lineObj.itemStyle.normal.color = webtop.getRedColor();
                            lr = parseFloat(tolerance.value);
                        }
                        if(parseFloat(tolerance.value) || parseFloat(tolerance.value) === 0){
                            lines.push(lineObj);
                        }
                    });
                }
                let yAxis = [];
                cycles.forEach(cycle => {
                    let date = cycle.startedAt.substring(0,10) + ' ' + cycle.startedAt.substring(11,19);
                    if(isSetXAxis){
                        xAxis.push(cycle.code + ' / ' + date);
                    }
                    metrics.forEach(metric => {
                        let addDeviationFlag = true;
                        let limitStyle = {
                            normal: {
                                color: webtop.getGreenColor()
                            }
                        };
                        if (metric.cycleId == cycle.id) {
                            if(metric.flag == 0 || metric.flag == 2){
                                addDeviationFlag = false;
                            }
                            if (dimension.id == metric.dimensionId) {
                                if(addDeviationFlag){
                                    let deviation = parseFloat(metric.deviation);
                                    if(deviation > ut && us > deviation){
                                        limitStyle.normal.color =  webtop.getYellowColor();
                                    }else if(deviation > us){
                                        limitStyle.normal.color =  webtop.getRedColor();
                                    }else if(deviation > ls && lt > deviation){
                                        limitStyle.normal.color =  webtop.getYellowColor();
                                    }else if(deviation < ls){
                                        limitStyle.normal.color =  webtop.getRedColor();
                                    }else if(deviation < ut){
                                        limitStyle.normal.color =  webtop.getGreenColor();
                                    }else if(deviation > lt){
                                        limitStyle.normal.color =  webtop.getGreenColor();
                                    }
                                    if(metric.flag == 4 || metric.flag == 8){
                                        limitStyle.normal.color =  webtop.getGrayColor();
                                    }
                                    isShowChart = true;
                                    yAxis.push({value:metric.deviation,itemStyle: limitStyle});
                                }else{
                                    if(isShowNullValue){
                                        limitStyle.normal.color =  webtop.getGreenColor();
                                        yAxis.push({value:'',itemStyle: limitStyle});
                                    }
                                }
                            }
                        }
                    });
                });
                chartLineLength = yAxis.length > chartLineLength ? yAxis.length : chartLineLength;
                let obj = {
                    type: 'bar',
                    data: yAxis
                };
                if(chartType == 'line'){
                    obj.type = 'line';
                    obj.symbol = 'circle';
                    obj.symbolSize = 4;
                    obj.lineStyle ={normal: {width: 1}};
                    obj.showAllSymbol = true;
                }
                series.push(obj);
            });
            lines.forEach(line => {
                if(line.name == 'ut'){
                    line.data = this.setLimitLineData(chartLineLength, ut);
                }else if(line.name == 'lt'){
                    line.data = this.setLimitLineData(chartLineLength, lt);
                }else if(line.name == 'ur'){
                    line.data = this.setLimitLineData(chartLineLength, ur);
                }else if(line.name == 'lr'){
                    line.data = this.setLimitLineData(chartLineLength, lr);
                }else if(line.name == 'us'){
                    line.data = this.setLimitLineData(chartLineLength, us);
                }else if(line.name == 'ls'){
                    line.data = this.setLimitLineData(chartLineLength, ls);
                }
                series.push(line);
            });
            const option = {
                animation: animation,
                tooltip: {
                    trigger: 'axis',
                    show: tooltip
                },
                grid: {
                    top: '0',
                    left: '0',
                    right: '0',
                    bottom: '0'
                },
                xAxis: {
                    type: 'category',
                    show:false,
                    axisLabel: {
                        margin:0
                    },
                    data:xAxis
                },
                yAxis: {
                    type: 'value',
                    show: false,
                    axisLabel: {
                        margin:0
                    }
                },
                series: series
            };
            if(isShowChart){
                const myChart = echarts.init(this.refs.container);
                myChart.setOption(option);
            }
        }
    }

    setLimitLineData(len,lineValue){
        const lineData = [];
        if(!len){
            return [];
        }
        for(let i = 0;i < len;i++){
            lineData.push(lineValue);
        }
        return lineData;
    }
}

export default reduxUtility.connectComponent({
    component: ChartDescriptionBox,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});