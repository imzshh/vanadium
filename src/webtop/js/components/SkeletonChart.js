/**
 * Created by benyue.liu on 2016/10/14.
 */
import React, {Component, PropTypes} from 'react';
import echarts, {line, bar} from 'echarts';
import {Card,Spin} from 'antd';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';

class SkeletonChart extends Component {

    render(){
        const {lang,style,imgData,data} = this.props;
        const parentStyle = Object.assign({},style);
        const chartStyle = {
            position: 'absolute',
            zIndex: 10,
            top: 0,
            left: 0,
            bottom: 0,
            width: '100%'
        };
        const opacity = imgData ? 100 : 0;
        return (
            <div style={parentStyle}>
                <img src={`data:image/jpg;base64,${imgData ? imgData : ''}`} alt="" width={style.width} height={style.height} style={{opacity:opacity}}/>
                <div ref="container" style={chartStyle}></div>
            </div>
        )
    }

    componentDidMount(){
        webtop.addEventHandler('resize',() => {
            const skeletonChart = this.skeletonChart;
            if(skeletonChart){
                skeletonChart.resize();
            }
        });
        this.setChartOptions();
    }

    componentWillUnmount(){
        webtop.removeEventHandler('resize',()=>{});
    }

    componentDidUpdate(nextProps,nextState){
        const isUpdateComponent = nextProps.data != this.props.data
                || (nextProps.metricSet != this.props.metricSet && this.props.metricSet);
        if(isUpdateComponent){
            this.setChartOptions();
        }
    }

    setChartOptions(){
        const skeletonChart = this.skeletonChart = echarts.init(this.refs.container);
        const {data,animation,metricSet} = this.props;

        let yAxis = [],xAxis = [],series = [],xAxisLabel = '';
        if(data){
            let limitStyle = {
                normal: {
                    color: webtop.getGreenColor()
                }
            };
            data.forEach(item => {
                let xValue = parseFloat(item.nominalValueX);
                if(item.offsetValueX){
                    xValue = parseFloat(item.nominalValueX) + parseInt(item.offsetValueX,10);
                }
                let yValue = parseFloat(item.nominalValueY);
                if(item.offsetValueY){
                    yValue = parseFloat(item.nominalValueY) + parseInt(item.offsetValueY,10);
                }
                yAxis.push([xValue,yValue]);
            });
            series.push({
                type: 'line',
                data: yAxis
            });
        }
        // if(metricSet){
        //     const {dimensions,cycles,metrics} = metricSet;
        //     dimensions.forEach(dimension => {
        //         const {tolerances,statistic} = dimension;
        //         let nominalValue = null;
        //         tolerances.forEach(tolerance => {
        //             if(tolerance.code == 'Nominal'){
        //                 nominalValue = tolerance.value;
        //             }
        //         });
        //         let pointYAxis = [];
        //         cycles.forEach(cycle => {
        //             xAxisLabel = cycle.code + ' / ' + cycle.startedAt.substring(0,10) + ' ' + cycle.startedAt.substring(11,19);
        //             metrics.forEach(metric => {
        //                 let addActualFlag = true;
        //                 if(metric.flag == 0 || metric.flag == 2){
        //                     addActualFlag = false;
        //                 }
        //                 if (metric.cycleId == cycle.id && dimension.id == metric.dimensionId) {
        //                     if(addActualFlag && nominalValue){
        //                         pointYAxis.push([nominalValue,metric.actual]);
        //                     }
        //                 }
        //             });
        //         });
        //         if(pointYAxis && pointYAxis.length){
        //             series.push({
        //                 type: 'line',
        //                 markLine: {
        //                     data: [
        //                         {name: '平均值',value: '',xAxis: series[0],yAxis}
        //                     ]
        //                 },
        //                 data: pointYAxis
        //             });
        //         }
        //     });
        // }
        const option = {
            animation: animation,
            tooltip: {
                trigger: 'axis',
                axisPointer:{
                    show: true,
                    type : 'cross',
                    lineStyle: {
                        type : 'dashed',
                        width : 1
                    }
                }
            },
            grid: {
                top: '5px',
                left: '5px',
                right: '5px',
                bottom: '5px',
                containLabel: true
            },
            toolbox: {
                show : true,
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