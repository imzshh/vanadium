/**
 * Created by Administrator on 2016-7-11.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import DateTime from '../utilities/DateTime';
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
        return <div ref="container" style={divStyle} onClick={this.handleViewCorrelationTrendChartClick.bind(this)}></div>
    }

    handleViewCorrelationTrendChartClick(e){
        const {onClick} = this.props;
        if(onClick){
            onClick(e);
        }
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
        const {chartData,chartSet} = this.props;
        const {isShowEmpty} = chartSet || {};
        const nextChartSet = nextProps.chartSet || {};
        let isUpdateChart = chartData != nextProps.chartData ||
            isShowEmpty != nextChartSet.isShowEmpty;
        if (isUpdateChart) {
            this.setChart();
        }
    }

    setChart(){
        const {chartData,animation,chartSet} = this.props;
        const {isShowEmpty,tooltip} = chartSet || {};
        const myChart = this.myChart = echarts.init(this.refs.container);
        let series = [],legendData = [],xAxis = [];
        if (chartData) {
            const {dimensions,cycles,metrics} = chartData;
            if(!cycles.length || !metrics.length){
                return;
            }
            dimensions.forEach(dimension => {
                let yAxis = [];
                legendData.push(dimension.name);
                cycles.forEach(cycle => {
                    let date = cycle.startedAt ? DateTime.parse(cycle.startedAt).toString() : '';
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
                trigger: 'axis',
                show: tooltip !== undefined ? tooltip : true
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

export default reduxUtility.connectComponent({
    component: CorrelationTrendChart,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});