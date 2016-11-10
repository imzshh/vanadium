/**
 * Created by idas on 2016/8/9.
 */
import React, {Component, PropTypes} from 'react';
import * as webtop from '../utilities/webtopUtility';
import echarts, {line, bar} from 'echarts';

class CrossCorrelationPartsChart extends Component {

    render() {
        let divStyle = {
            height: 'calc(100vh - 280px)',
            minHeight: 300
        };
        return <div ref="container" style={divStyle}></div>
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
        const {isShowEmpty,chartType,correlationDimensions,data} = this.props;
        let isUpdateChart = correlationDimensions != nextProps.correlationDimensions ||
            chartType != nextProps.chartType ||
            data != nextProps.data ||
            isShowEmpty != nextProps.isShowEmpty;
        if (isUpdateChart) {
            this.setChart();
        }
    }

    setChart(){
        const {data,animation,isShowEmpty,chartType,correlationDimensions} = this.props;
        const myChart = this.myChart = echarts.init(this.refs.container);
        let series = [],legendData = [],xAxis = [];
        if (data) {
            data.forEach((dataItem,dataIndex) => {
                const {dimensions,cycles,metrics} = dataItem;
                if(!cycles.length || !metrics.length){
                    return;
                }
                dimensions.forEach(dimension => {
                    let isSelectedDimension = false;
                    correlationDimensions.forEach(correlationDimension => {
                        let correlationDimensionId = null;
                        if(dataIndex == 0){
                            correlationDimensionId = correlationDimension.dimensionId1;
                        }else if(dataIndex == 1){
                            correlationDimensionId = correlationDimension.dimensionId2;
                        }
                        if(dimension.id == correlationDimensionId){
                            isSelectedDimension = true;
                        }
                    });
                    if(!isSelectedDimension){
                        return;
                    }

                    let yAxis = [];
                    legendData.push(dimension.name);
                    cycles.forEach(cycle => {
                        xAxis.push(cycle.code);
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
                        name: dimension.name,
                        type: chartType,
                        symbol: 'circle',
                        symbolSize: 6,
                        showAllSymbol:true,
                        data: yAxis
                    };
                    series.push(obj);
                });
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

module.exports = CrossCorrelationPartsChart;