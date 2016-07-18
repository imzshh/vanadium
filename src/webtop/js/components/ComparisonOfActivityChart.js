/**
 * Created by Administrator on 2016-7-13.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import echarts, {line, bar} from 'echarts';

class ComparisonOfActivityChart extends Component {

    render(){
        return <div ref="container" style={{height:300}}></div>
    }

    componentDidMount(){
        this.setChartOption(this.props);
    }

    componentWillUpdate(nextProps,nextState){
        let isUpdateChart = nextProps.data != this.props.data ||
            nextProps.chartType == this.props.chartType;
        if(!isUpdateChart){
            return;
        }
        this.setChartOption(nextProps);
    }

    setChartOption(nowProps){
        const myChart = echarts.init(this.refs.container);
        window.addEventListener('resize', function () {
            myChart.resize();
        });
        const {animation,data,chartType} = nowProps;
        let series = [],xAxis = [],activityHtml = '',isActivity = false;
        if (data) {
            const {activity,metricSet} = data;
            const {dimensions,cycles,metrics} = metricSet;
            if(!cycles.length || !metrics.length){
                return;
            }
            let metricsLength = metrics.length;
            dimensions.forEach(dimension => {
                let lines = [];
                const tolerances = dimension.tolerances;
                let ur = '',lr = '',ut = '',lt = '',us = '',ls = '';
                tolerances.forEach(tolerance => {
                    if(tolerance.code == 'Nominal'){
                        return;
                    }
                    let lineObj = {
                        symbol: 'none',
                        type: 'line',
                        data: [],
                        itemStyle: {normal: {color: webtop.getGreenColor(),lineStyle:{width:1}}}
                    };
                    if(tolerance.code == 'TrendUpper'){
                        lineObj.name = 'ut';
                        ut = tolerance.value;
                    }else if(tolerance.code == 'TrendLower'){
                        lineObj.name = 'lt';
                        lt = tolerance.value;
                    }else if(tolerance.code == 'SpecUpper'){
                        lineObj.name = 'us';
                        lineObj.itemStyle.normal.color = webtop.getYellowColor();
                        us = tolerance.value;
                    }else if(tolerance.code == 'SpecLower'){
                        lineObj.name = 'ls';
                        lineObj.itemStyle.normal.color = webtop.getYellowColor();
                        ls = tolerance.value;
                    }else if(tolerance.code == 'RejectUpper'){
                        lineObj.name = 'ur';
                        lineObj.itemStyle.normal.color = webtop.getRedColor();
                        ur = tolerance.value;
                    }else if(tolerance.code == 'RejectLower'){
                        lineObj.name = 'lr';
                        lineObj.itemStyle.normal.color = webtop.getRedColor();
                        lr = tolerance.value;
                    }
                    for(let i=0;i<metricsLength;i++){
                        if(lineObj.name == 'ut'){
                            lineObj.data.push(ut);
                        }else if(lineObj.name == 'lt'){
                            lineObj.data.push(lt);
                        }else if(lineObj.name == 'us'){
                            lineObj.data.push(us);
                        }else if(lineObj.name == 'ls'){
                            lineObj.data.push(ls);
                        }else if(lineObj.name == 'ur'){
                            lineObj.data.push(ur);
                        }else if(lineObj.name == 'lr'){
                            lineObj.data.push(lr);
                        }

                    }
                    lines.push(lineObj);
                });
                activityHtml = 'lt : ' + lt + '<br/>ut : ' + ut + '<br/>ls : ' + ls +  '<br>us : ' + us + '<br/>lr : ' + lr + '<br/>ur : ' + ur;
                let yAxis = [],aYAxis = [];
                cycles.forEach(cycle => {
                    let date = cycle.startedAt.substring(0,10) + ' ' + cycle.startedAt.substring(11,19);
                    let time1 = new Date(cycle.startedAt);
                    let time2 = new Date(activity.createdAt);
                    if(time2 < time1){
                        isActivity = true;
                    }
                    if(isActivity){
                        aYAxis.push(0);
                    }else{
                        aYAxis.push('');
                    }
                    xAxis.push(cycle.code + ' / ' + date);
                    let flag = true;
                    metrics.forEach(metric => {
                        let limitStyle = {
                            normal: {
                                color: webtop.getGreenColor()
                            }
                        };
                        if (metric.cycleId == cycle.id) {
                            if(metric.deviation === undefined){
                                flag = false;
                            }
                            if (dimension.id == metric.dimensionId) {
                                if(flag){
                                    if(metric.deviation > ut && us > metric.deviation){
                                        limitStyle.normal.color =  webtop.getYellowColor();
                                    }else if(metric.deviation > us){
                                        limitStyle.normal.color =  webtop.getRedColor();
                                    }else if(metric.deviation > ls && lt > metric.deviation){
                                        limitStyle.normal.color =  webtop.getYellowColor();
                                    }else if(metric.deviation < ls){
                                        limitStyle.normal.color =  webtop.getRedColor();
                                    }else if(metric.deviation < ut){
                                        limitStyle.normal.color =  webtop.getGreenColor();
                                    }else if(metric.deviation > lt){
                                        limitStyle.normal.color =  webtop.getGreenColor();
                                    }
                                    yAxis.push({value:metric.deviation,itemStyle: limitStyle});
                                }else{
                                    limitStyle.normal.color =  webtop.getGreenColor();
                                    yAxis.push({value:'',itemStyle: limitStyle});
                                }
                            }
                        }
                    });
                });
                let obj = {
                    name: 'value',
                    type: chartType,
                    data: yAxis
                };
                series.push(obj);
                lines.forEach(line => {
                    series.push(line);
                });
                if(!isActivity){
                    aYAxis.push(0);
                }
                if(activity){
                    let date = activity.createdAt.substring(0,10) + ' ' + activity.createdAt.substring(11,19);
                    let option = {
                        type: 'line',
                        stack: 'activity',
                        symbol: 'circle',
                        symbolSize: 10,
                        showAllSymbol:true,
                        tooltip : {
                            trigger: 'item',
                            formatter: activity.title + ' / ' + date + '<br/>' + activityHtml
                        },
                        data:aYAxis,
                        itemStyle: {normal: {color: webtop.getRedColor()}}
                    };
                    series.push(option);
                }
            });
        }
        const option = {
            animation: animation,
            tooltip: {
                trigger: 'axis'
            },
            grid: {
                top: '1.5%',
                left: '0',
                right: '0',
                bottom: '0',
                containLabel: true
            },
            xAxis: [
                {
                    type: 'category',
                    show:false,
                    data:xAxis
                }
            ],
            yAxis: [
                {
                    type: 'value'
                }
            ],
            series: series
        };

        myChart.setOption(option);
        myChart.on("click",function(value){
            if(value.seriesType == 'line'){
                if(nowProps.onClick){
                    let obj = {
                        visible: true
                    };
                    if(data){
                        obj.activity = data.activity;
                    }
                    nowProps.onClick(obj);
                }
            }
        });
    }
}

export default reduxUtility.connectComponent({
    component: ComparisonOfActivityChart,
    stateProps: [
        'lang'
    ],
    actionProps: []
});