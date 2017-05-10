/**
 * Created by benyue.liu on 2016/10/14.
 */
import React, {Component, PropTypes} from 'react';
import echarts, {line, bar} from 'echarts';
import {Card,Spin} from 'antd';
import * as pathUtility from '../utilities/pathUtility';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import DateTime from '../utilities/DateTime';

class SkeletonChart extends Component {

    render(){
        const {lang,style,chartData,chartSet} = this.props;
        const {backgroundImageBase64Data} = chartSet || {};
        const parentStyle = Object.assign({},style);
        const chartStyle = {
            position: 'absolute',
            zIndex: 10,
            top: 0,
            left: 0,
            bottom: 0,
            width: '100%'
        };
        const opacity = backgroundImageBase64Data ? 100 : 0;
        const imageUrl = pathUtility.parseImgUrl(backgroundImageBase64Data);
        return (
            <div style={parentStyle} onClick={this.handleViewChartClick.bind(this)}>
                {
                    imageUrl ? <img src={imageUrl} alt="" width={style.width} height={style.height} style={{opacity:opacity}}/> : ''
                }
                <div ref="container" style={chartStyle}></div>
            </div>
        )
    }

    componentDidMount(){
        this.setChartOptions();
        this.handleWindowResizeListenEvent = () => {
            const skeletonChart = this.skeletonChart;
            if(skeletonChart){
                skeletonChart.resize();
            }
        };
        webtop.addEventHandler('resize',this.handleWindowResizeListenEvent);
        this.setChartOptions();
    }

    componentWillUnmount(){
        if(this.handleWindowResizeListenEvent && typeof this.handleWindowResizeListenEvent === 'function'){
            webtop.removeEventHandler('resize',this.handleWindowResizeListenEvent);
        }
    }

    componentDidUpdate(nextProps,nextState){
        const {chartData,isEdit,chartSet} = this.props;
        if(isEdit){
            const {features} = chartSet || {};
            const nextChartSet = nextProps.chartSet || {};
            if(nextChartSet.features != features){
                this.setChartOptions();
            }
        }else{
            if(nextProps.chartData != chartData && chartData){
                this.setChartOptions();
            }
        }
    }

    handleViewChartClick(e){
        const {onClick} = this.props;
        if(onClick){
            onClick(e);
        }
    }

    setChartOptions(){
        const skeletonChart = this.skeletonChart = echarts.init(this.refs.container);
        const {animation,chartData,chartSet} = this.props;
        const {features,deviationScaleTimes = 100,tooltip} = chartSet || {};
        let yAxis = [],series = [];
        if(features){
            if(chartData){
                const {dimensions,cycles,metrics} = chartData;
                const metricObj = this.getMetricData(metrics);
                cycles.forEach((cycle,index) => {
                    let pointYAxis = [];
                    const startedAt = cycle.startedAt ? DateTime.parse(cycle.startedAt).toString() : '';
                    let xAxisLabel = cycle.code + ' / ' + startedAt;
                    const currentMetric = metricObj['cycle_'+cycle.id];
                    features.forEach(feature => {
                        let pointX = 0,pointY = 0;
                        if(index === 0){
                            const yAxisItem = this.getFeaturesAxisItem(feature);
                            yAxis.push(yAxisItem);
                        }
                        if (currentMetric) {
                            const currentPointX = currentMetric['dimension_'+feature.pointXId];
                            if(currentPointX){
                                if (feature.useSpecifiedValueX) {
                                    pointX = feature.specifiedValueX;
                                } else {
                                    if (currentPointX.actual && currentPointX.deviation) {
                                        pointX = feature.nominalValueX + currentPointX.deviation * deviationScaleTimes;
                                    } else {
                                        pointX = feature.nominalValueX;
                                    }
                                }
                            }
                            const currentPointY = currentMetric['dimension_'+feature.pointYId];
                            if(currentPointY){
                                if (feature.useSpecifiedValueY) {
                                    pointY = feature.specifiedValueY;
                                } else {
                                    if (currentPointY.actual && currentPointY.deviation) {
                                        pointY = feature.nominalValueY + currentPointY.deviation * deviationScaleTimes;
                                    } else {
                                        pointY = feature.nominalValueY;
                                    }
                                }
                            }
                        }
                        pointYAxis.push([pointX,pointY]);
                    });
                    if(pointYAxis.length){
                        const seriesObj = {
                            smooth: true,
                            type: 'line',
                            symbol: 'circle',
                            symbolSize: 6,
                            itemStyle: {
                                normal: {
                                    lineStyle:{
                                        width:1
                                    }
                                }
                            },
                            data: pointYAxis
                        };
                        if(xAxisLabel){
                            seriesObj.name = xAxisLabel;
                        }
                        series.push(seriesObj);
                    }
                });
                if(yAxis && yAxis.length){
                    series.push({
                        type: 'line',
                        smooth: true,
                        symbol: 'circle',
                        symbolSize: 6,
                        itemStyle: {
                            normal: {
                                color: webtop.getGreenColor(),
                                lineStyle:{
                                    width:1,
                                    color: webtop.getGreenColor(),
                                }
                            }
                        },
                        data: yAxis
                    });
                }
            }
        }

        const option = {
            animation: animation,
            tooltip: {
                trigger: 'axis',
                show: tooltip !== undefined ? tooltip : true,
                axisPointer:{
                    show: false,
                    type : 'cross'
                },
            },
            grid: {
                top: '10px',
                left: '5px',
                right: '5px',
                bottom: '5px',
                containLabel: true
            },
            xAxis: {
                type: 'value',
                axisTick: {
                    show: false
                }
            },
            yAxis: {
                type: 'value',
                axisTick: {
                    show: false
                }
            },
            series: series
        };
        skeletonChart.setOption(option);
    }

    getMetricData(metrics){
        const metricObj = {};
        metrics && metrics.forEach(metric => {
            let currentCycle = metricObj['cycle_'+metric.cycleId];
            if(!currentCycle){
                currentCycle = {};
            }
            currentCycle['dimension_'+metric.dimensionId] = {
                    actual: metric.actual,
                    deviation: metric.deviation
            };
            metricObj['cycle_'+metric.cycleId] = currentCycle;
        });
        return metricObj;
    }

    getFeaturesAxisItem(feature){
        let limitStyle = {
            normal: {
                color: webtop.getGreenColor(),
                width: 1
            }
        };
        let xValue = parseFloat(feature.nominalValueX);
        if(xValue){
            xValue = xValue.toFixed(2);
        }
        if(feature.offsetValueX){
            xValue = xValue + parseInt(feature.offsetValueX,10);
        }
        let yValue = parseFloat(feature.nominalValueY);
        if(yValue){
            yValue = yValue.toFixed(2);
        }
        if(feature.offsetValueY){
            yValue = yValue + parseInt(feature.offsetValueY,10);
        }
        return {value:[xValue,yValue],itemStyle: {lineStyle:limitStyle}};
    }
}

export default reduxUtility.connectComponent({
    component: SkeletonChart,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});