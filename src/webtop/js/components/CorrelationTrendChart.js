/**
 * Created by Administrator on 2016-7-11.
 */
import React, {Component, PropTypes} from 'react';
import echarts, {line, bar} from 'echarts';
import {Spin} from 'antd';

class CorrelationTrendChart extends Component {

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
        return <div ref="container" style={{height:h}}></div>
    }

    componentWillUpdate(nextProps) {
        const {data,animation,isShowEmpty} = nextProps;
        let isUpdateChart = data != this.props.data ||
                            isShowEmpty != this.props.isShowEmpty;
        if (!isUpdateChart) {
            return;
        }
        const myChart = echarts.init(this.refs.container);
        let series = [],legendData = [],xAxis = [];
        if (data) {
            const {dimensions,cycles,metrics} = data;
            if(!cycles.length || !metrics.length){
                return;
            }
            dimensions.forEach(dimension => {
                let yAxis = [];
                legendData.push(dimension.fullName);
                cycles.forEach(cycle => {
                    let date = cycle.startedAt.substring(0,10) + ' ' + cycle.startedAt.substring(11,19);
                    xAxis.push(cycle.code + ' / ' + date);
                    let flag = true;
                    metrics.forEach(metric => {
                        if (metric.cycleId == cycle.id) {
                            if(metric.deviation === undefined){
                                flag = false;
                            }
                            if (dimension.id == metric.dimensionId) {
                                if(flag){
                                    yAxis.push(metric.deviation);
                                }else{
                                    if(isShowEmpty){
                                        yAxis.push('');
                                    }
                                }
                            }
                        }
                    });
                });
                let obj = {
                    name: dimension.fullName,
                    type: 'line',
                    symbol: 'circle',
                    symbolSize: 6,
                    showAllSymbol:true,
                    data: yAxis
                };
                series.push(obj);
            });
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
    }

}

module.exports = CorrelationTrendChart;