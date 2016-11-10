/**
 * Created by benyue.liu on 2016/11/2.
 */
import React, {Component, ProTypes} from  'react';
import echarts, {line, bar} from 'echarts';
import * as webtop from '../utilities/webtopUtility';
import * as reduxUtility from '../utilities/reduxUtility';
import {message,Dropdown,Menu} from 'antd';
import SkeletonChart from './SkeletonChart';

class ChartDescriptionBox extends Component {

    render(){
        const {style,lang,chartSet} = this.props;
        const {type} = chartSet || {};
        if(type == 'skeleton'){
            return this.setSkeletonChart();
        }else if(type == 'qualificationRate'){
            return this.setQualificationRateChart();
        }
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
        const {data,onClick,chartSet,index} = this.props;
        if(data && onClick){
            const newChartSet = chartSet ? Object.assign({},chartSet,{tooltip: true}) : {tooltip: true};
            const newData = Object.assign({},data,{chartSet:newChartSet});
            onClick({
                chartData:newData,
                index,
            });
        }
    }

    setChart(){
        const {chartSet} = this.props;
        const {type} = chartSet || {};
        if(type == 'histogram'){
            this.setHistogramChart();
        }else if(type == 'control'){
            this.setControlChart();
        }else{
            this.setTendencyChart();
        }
    }

    setSkeletonChart(){
        const {data,style,animation,chartSet} =this.props;
        const {chartData} = data;
        let skeletonChartStyle = {
            position: 'relative',
            top: 0,
            left: 0,
            width: '100%',
            cursor: 'pointer',
            height: 500
        };
        if(style){
            skeletonChartStyle = Object.assign({}, skeletonChartStyle, style);
        }
        return <SkeletonChart style={skeletonChartStyle} isEdit={false} deviationScaleTimes={chartSet.deviationScaleTimes || 100} metricSet={chartData}
                              features={chartSet.features || []} imgData={chartSet.backgroundImageBase64Data || ''} animation={animation} chartSet={chartSet}
                              onClick={this.handleViewChartClick.bind(this)}/>
    }

    setQualificationRateChart(){
        const {lang,chartSet,data,animation} = this.props;
        const {chartData} = data;
        let showType = 'number',reportGroupType = 'cycle';
        if(chartSet){
            showType = chartSet.showType;
            reportGroupType = chartSet.reportGroupType;
        }
        return <QualificationRateReportChart lang={lang} animation={animation} reportGroupType={reportGroupType} qualityStatistics={chartData} data={chartSet}
                                             showType={showType} onClick={this.handleViewChartClick.bind(this)}/>
    }

    setHistogramChart(){
        const {data,lang,animation,chartSet} =this.props;
        if (data) {
            const {chartData} = data;
            const {type,tooltip} = chartSet || {};
            if(type != 'histogram'){
                return;
            }
            const myChart = echarts.init(this.refs.container);
            let xAxis = [], yAxis = [];
            if(chartData && chartData.length){
                chartData.forEach(value=> {
                    xAxis.push(value.text);
                    yAxis.push({value: value.value, itemStyle: {normal: {color: webtop.getGreenColor()}}});
                });
            }
            const option = {
                animation: animation,
                tooltip: {
                    trigger: 'axis',
                    show: tooltip
                },
                grid: {
                    top: '5px',
                    left: '25px',
                    right: '5px',
                    bottom: '5px'
                },
                xAxis:[{
                    type: 'category',
                    data: xAxis,
                    show: false
                }],
                yAxis:[{
                    type: 'value',
                    min: 0
                }],
                series: [
                    {
                        name: lang.amount,
                        type: 'bar',
                        stack: 'report',
                        data: yAxis,
                    },
                ]
            };
            myChart.setOption(option);
        }
    }

    setControlChart(){
        const {data,lang,animation,chartSet} = this.props;
        const {type,tooltip} = chartSet || {};
        if(!data || type != 'control'){
            return;
        }
        const {chartData} = data;
        const topChart = echarts.init(this.refs.container);
        let yTopAxis = [],topUpperLimit = [],topLowerLimit = [],topCenter = [],topSubGroupCode = [],topTitle = '',
            yBottomAxis = [],bottomCenter = [],bottomLowerLimit = [],bottomUpperLimit = [],bottomSubGroupCode = [],bottomTitle = '';
        let topSubGroups = [],bottomSubGroups = [];
        if(chartData && chartData.length){
            let tCenter = (chartData[0].lowerLimit + chartData[0].upperLimit)/2 ;
            topSubGroups = chartData[0].subGroups;
            if(!topSubGroups){
                return;
            }
            topTitle = chartData[0].controlChartMode;
            topSubGroups.forEach(group => {
                let topXName = lang.subGroupCode + ":" + group.name;
                topSubGroupCode.push(topXName);
                topCenter.push(tCenter ? parseFloat(tCenter).toFixed(2) : tCenter);
                topLowerLimit.push(chartData[0].lowerLimit ? parseFloat(chartData[0].lowerLimit).toFixed(2) : chartData[0].lowerLimit);
                topUpperLimit.push(chartData[0].upperLimit ? parseFloat(chartData[0].upperLimit).toFixed(2) : chartData[0].upperLimit);
                let topColor = webtop.getGreenColor();
                if(chartData[0].lowerLimit > group.value || chartData[0].upperLimit < group.value){
                    topColor = webtop.getRedColor();
                }
                yTopAxis.push({value:group.value ? parseFloat(group.value).toFixed(2) : group.value, itemStyle: {normal: {color: topColor}}});
            });

            bottomSubGroups = chartData[1].subGroups;
            if(!bottomSubGroups){
                return;
            }
            bottomTitle = chartData[1].controlChartMode;
            let bCenter = (chartData[1].lowerLimit + chartData[1].upperLimit)/2 ;
            bottomSubGroups.forEach(group => {
                let bottomXName = lang.subGroupCode + ":" + group.name;
                bottomSubGroupCode.push(bottomXName);
                bottomCenter.push(bCenter ? parseFloat(bCenter).toFixed(2) : bCenter);
                bottomLowerLimit.push(chartData[1].lowerLimit ? parseFloat(chartData[1].lowerLimit).toFixed(2) : chartData[1].lowerLimit);
                bottomUpperLimit.push(chartData[1].upperLimit ? parseFloat(chartData[1].upperLimit).toFixed(2) : chartData[1].upperLimit);
                let bottomColor = webtop.getGreenColor();
                if(chartData[1].lowerLimit > group.value || chartData[1].upperLimit < group.value){
                    bottomColor = webtop.getRedColor();
                }
                yBottomAxis.push({value:group.value ? parseFloat(group.value).toFixed(2) : group.value, itemStyle: {normal: {color: bottomColor}}});
            });
        }

        let limitStyle = {
            color: webtop.getRedColor(),
            lineStyle:{width:1}
        };

        let topOption = {
            animation: animation,
            tooltip: {
                trigger: 'axis',
                show: tooltip
            },
            grid: {
                top: '5px',
                left: '25px',
                right: '5px',
                bottom: '5px'
            },
            xAxis: {
                type: 'category',
                show: false,
                data: topSubGroupCode
            },
            yAxis:{
                type: 'value'
            },
            series: [
                {
                    name: lang.centreLine,
                    type: 'line',
                    symbol: 'none',
                    symbolSize: 0,
                    data:topCenter,
                    itemStyle: {normal: {color: webtop.getGreyishColor(),lineStyle:{width:1}}}
                },{
                    name: lang.upperControlLimit,
                    type: 'line',
                    symbol: 'none',
                    symbolSize: 0,
                    data:topUpperLimit,
                    itemStyle: {normal: limitStyle}
                },{
                    name: lang.lowerControlLimit,
                    type: 'line',
                    symbol: 'none',
                    symbolSize: 0,
                    data:topLowerLimit,
                    itemStyle: {normal: limitStyle}
                },{
                    name: topTitle,
                    type: 'line',
                    symbol: 'circle',
                    symbolSize: 6,
                    showAllSymbol:true,
                    data:yTopAxis,
                    itemStyle: {normal: {color: webtop.getGrayColor(),lineStyle:{width:1}}}
                },{
                    name:  lang.centreLine,
                    type: 'line',
                    symbol: 'none',
                    symbolSize: 0,
                    data:bottomCenter,
                    itemStyle: {normal: {color: webtop.getGreyishColor(),lineStyle:{width:1}}}
                },{
                    name: lang.upperControlLimit,
                    type: 'line',
                    symbol: 'none',
                    symbolSize: 0,
                    data:bottomUpperLimit,
                    itemStyle: {normal: limitStyle}
                },{
                    name:lang.lowerControlLimit,
                    type: 'line',
                    symbol: 'none',
                    symbolSize: 0,
                    data:bottomLowerLimit,
                    itemStyle: {normal: limitStyle}
                },{
                    name: bottomTitle,
                    type: 'line',
                    symbol: 'circle',
                    symbolSize: 6,
                    showAllSymbol:true,
                    data: yBottomAxis,
                    itemStyle: {normal: {color: webtop.getGrayColor(),lineStyle:{width:1}}}
                }
            ]
        };
        topChart.setOption(topOption);
    }

    setTendencyChart(){
        const {data,animation,chartSet} = this.props;
        const {chartType,isShowNullValue,tooltip,type} = chartSet || {};
        if(data){
            const {chartData} = data;
            if(!chartData){
                return;
            }
            if(type != 'tendency'){
                return;
            }
            let series = [],xAxis = [],isShowChart = false,lines = [],chartLineLength = 0;
            let ur = '', lr = '', ut = '', lt = '', us = '', ls = '';
            const {dimensions,cycles,metrics} = chartData;
            if(!cycles || !cycles.length || !metrics || !metrics.length){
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
                    name: dimension.name,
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
                    top: '5px',
                    left: '25px',
                    right: '5px',
                    bottom: '5px'
                },
                xAxis: {
                    type: 'category',
                    show: false,
                    data:xAxis
                },
                yAxis: {
                    type: 'value'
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