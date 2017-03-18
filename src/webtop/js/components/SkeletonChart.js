/**
 * Created by benyue.liu on 2016/10/14.
 */
import React, {Component, PropTypes} from 'react';
import echarts, {line, bar} from 'echarts';
import {Card,Spin} from 'antd';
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
        return (
            <div style={parentStyle} onClick={this.handleViewChartClick.bind(this)}>
                <img src={`data:image/jpg;base64,${backgroundImageBase64Data ? backgroundImageBase64Data : ''}`} alt="" width={style.width} height={style.height} style={{opacity:opacity}}/>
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
            let limitStyle = {
                normal: {
                    color: webtop.getGreenColor(),
                    width: 1
                }
            };
            features.forEach(item => {
                let xValue = parseFloat(item.nominalValueX);
                if(xValue){
                    xValue = xValue.toFixed(2);
                }
                if(item.offsetValueX){
                    xValue = xValue + parseInt(item.offsetValueX,10);
                }
                let yValue = parseFloat(item.nominalValueY);
                if(yValue){
                    yValue = yValue.toFixed(2);
                }
                if(item.offsetValueY){
                    yValue = yValue + parseInt(item.offsetValueY,10);
                }
                yAxis.push({value:[xValue,yValue],itemStyle: {lineStyle:limitStyle}});
            });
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
            if(chartData){
                const {dimensions,cycles,metrics} = chartData;
                cycles.forEach(cycle => {
                    let pointYAxis = [];
                    const startedAt = cycle.startedAt ? DateTime.parse(cycle.startedAt).toString() : '';
                    let xAxisLabel = cycle.code + ' / ' + startedAt;
                    features.forEach(feature => {
                        let pointX = 0,pointY = 0;
                        metrics.forEach(metric => {
                            if (metric.cycleId == cycle.id) {
                                if(feature.pointXId == metric.dimensionId){
                                    if (feature.useSpecifiedValueX) {
                                        pointX = feature.specifiedValueX;
                                    } else {
                                        if (metric.actual && metric.deviation) {
                                            pointX = feature.nominalValueX + metric.deviation * deviationScaleTimes;
                                        } else {
                                            pointX = feature.nominalValueX;
                                        }
                                    }
                                }
                                if(feature.pointYId == metric.dimensionId){
                                    if (feature.useSpecifiedValueY) {
                                        pointY = feature.specifiedValueY;
                                    } else {
                                        if (metric.actual && metric.deviation) {
                                            pointY = feature.nominalValueY + metric.deviation * deviationScaleTimes;
                                        } else {
                                            pointY = feature.nominalValueY;
                                        }
                                    }
                                }
                            }
                        });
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