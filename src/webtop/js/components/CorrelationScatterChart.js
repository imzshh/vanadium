/**
 * Created by Administrator on 2016-7-11.
 */
import React, {Component, PropTypes} from 'react';
import * as webtop from '../utilities/webtopUtility';
import echarts, {line, bar} from 'echarts';
import {Spin} from 'antd';

class CorrelationScatterChart extends Component {

    render() {
        const {height,data} = this.props;
        let h = 600;
        if(height){
            h = height
        }
        if(!data){
            return (
                <div className='v-init-loading'>
                    请稍后，数据正在加载中 <Spin />
                </div>
            )
        }
        return <div ref="container" style={{height:h,width:h}}></div>
    }

    componentWillUpdate(nextProps) {
        if (nextProps.data == this.props.data) {
            return;
        }
        const myChart = echarts.init(this.refs.container);
        const {data,animation} = nextProps;
        let yAxis = [],legendData = [],xAxis = [],minValue = 0,maxValue = 0;
        if (data) {
            const {dimensions,cycles,metrics} = data;
            if(!cycles.length || !metrics.length){
                return;
            }
            cycles.forEach(cycle => {
                let deviations = [];
                let flag = true;
                metrics.forEach(metric => {
                    if (metric.cycleId == cycle.id) {
                        if(metric.deviation === undefined){
                            flag = false;
                        }
                        if(flag){
                            minValue = metric.deviation > minValue ? minValue : metric.deviation;
                            maxValue = metric.deviation > maxValue ? metric.deviation : maxValue;
                        }
                        if (dimensions[0].id == metric.dimensionId) {
                            if(flag){
                                xAxis.push(metric.deviation);
                            }
                            deviations[0] = metric.deviation;
                        } else if (dimensions[1].id == metric.dimensionId) {
                            deviations[1] = metric.deviation;
                        }
                    }
                });
                if(flag){
                    yAxis.push(deviations);
                }
            });
            legendData.push(dimensions[0].fullName + ':' + dimensions[1].fullName);
        }
        const option = {
            animation: animation,
            tooltip: {
                trigger: 'axis'
            },
            legend: {
                data: legendData,
                orient: 'horizontal',
                left: 'center'
            },
            grid: {
                left: '1%',
                right: '1%',
                bottom: '1%',
                containLabel: true
            },
            xAxis: [
                {
                    type: 'value',
                    min: minValue - 0.1,
                    max: maxValue + 0.1,
                    data: xAxis,
                    boundaryGap: true
                }
            ],
            yAxis: [
                {
                    type: 'value',
                    min: minValue - 0.1,
                    max: maxValue + 0.1,
                    boundaryGap: true
                }
            ],
            series: [
                {   name: legendData[0],
                    type: 'scatter',
                    data: yAxis,
                    itemStyle: {normal: {color: webtop.getGreenColor()}}
                }
            ]
        };

        myChart.setOption(option);
    }

}

module.exports = CorrelationScatterChart;