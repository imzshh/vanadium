/**
 * Created by Administrator on 2016-7-11.
 */
import React, {Component, PropTypes} from 'react';
import * as webtop from '../utilities/webtopUtility';
import echarts, {line, bar} from 'echarts';

class CorrelationTrendChart extends Component {

    render() {
        const {style} = this.props;
        let divStyle = {
            height: 'calc(100vh - 310px)',
            minHeight: 300
        };
        if(style){
            divStyle = Object.assign({},divStyle,style);
        }
        return <div ref="container" style={divStyle}></div>
    }

    componentDidMount(){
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

    componentWillUpdate(nextProps) {
        const {data,animation,isShowEmpty} = nextProps;
        let isUpdateChart = data != this.props.data ||
                            isShowEmpty != this.props.isShowEmpty;
        if (!isUpdateChart) {
            return;
        }
        const myChart = this.myChart = echarts.init(this.refs.container);
        let series = [],legendData = [],xAxis = [];
        if (data) {
            const {dimensions,cycles,metrics} = data;
            if(!cycles.length || !metrics.length){
                return;
            }
            dimensions.forEach(dimension => {
                let yAxis = [];
                legendData.push(dimension.name);
                cycles.forEach(cycle => {
                    let date = cycle.startedAt.substring(0,10) + ' ' + cycle.startedAt.substring(11,19);
                    if(isShowEmpty){
                        xAxis.push(cycle.code + ' / ' + date);
                    }
                    let deviationFlag = true;
                    metrics.forEach(metric => {
                        if (metric.cycleId == cycle.id) {
                            if(metric.flag == 0 || metric.flag == 2){
                                deviationFlag = false;
                            }
                            if (dimension.id == metric.dimensionId) {
                                if(deviationFlag){
                                    yAxis.push(metric.deviation);
                                    if(!isShowEmpty){
                                        xAxis.push(cycle.code + ' / ' + date);
                                    }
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
                    name: dimension.name,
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
                selectedMode: false,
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