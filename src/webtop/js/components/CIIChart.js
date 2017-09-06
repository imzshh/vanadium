/**
 * Created by jianglei on 2016/4/27.
 */
import React, {Component} from 'react';
import echarts, {line, bar} from 'echarts';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import DateTime from '../utilities/DateTime';

class CIIChart extends Component {
    render() {
        const {style} = this.props;
        let divStyle = {
            height: 'calc(100vh - 310px)',
            minHeight: 200
        };
        if(style){
            divStyle = style;
        }
        return <div ref="container" style={divStyle} onClick={this.handleViewCIIChartClick.bind(this)}></div>
    }

    handleViewCIIChartClick(e){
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
        const {targetLineValue} = chartSet || {};
        const nextChartSet = nextProps.chartSet || {};
        const isUpdateChart = nextProps.chartData != chartData ||
            nextChartSet.targetLineValue != targetLineValue;
        if(isUpdateChart){
            this.setChart();
        }
        this.myChart && this.myChart.resize();
    }

    setChart(){
        const myChart = this.myChart = echarts.init(this.refs.container);
        const {chartData,lang,getClickedStatisticBeginTime,animation,chartSet} =this.props;
        const {targetLineValue,tooltip} = chartSet || {};
        let xAxis = [], yAxis = [], targetLineYAxis = [];
        if (chartData) {
            chartData.forEach(ciiStatistic=> {
                let date = ciiStatistic.beginTime ? DateTime.parse(ciiStatistic.beginTime).toString() : '';
                xAxis.push(date);
                let ciiValue =  '';
                if (ciiStatistic.value) {
                    ciiValue = ciiStatistic.value.toFixed(2);
                }
                let colorVal = webtop.getGreenColor();
                if(ciiValue>targetLineValue){
                    colorVal = webtop.getRedColor();
                }
                yAxis.push({value: ciiValue, itemStyle: {normal: {color: colorVal}}});
                targetLineYAxis.push(targetLineValue);
            });
        }

        const option = {
            animation: animation,
            tooltip: {
                trigger: 'axis',
                show: tooltip !== undefined ? tooltip : true
            },
            legend: {
                data: [],
                orient: 'vertical',
                left: 'right',
                selectedMode: false,
            },
            grid: {
                top: '10px',
                left: '1%',
                right: '1%',
                bottom: '1%',
                containLabel: true
            },
            xAxis: [
                {
                    type: 'category',
                    data: xAxis,
                    boundaryGap: ['5%', '5%'],
                }
            ],
            yAxis: [
                {
                    type: 'value',
                    boundaryGap: ['5%', '5%'],
                }
            ],
            series: [
                {
                    name: "CII",
                    type: 'line',
                    stack: 'chart',
                    symbol: 'circle',
                    symbolSize: 6,
                    showAllSymbol:true,
                    itemStyle: {normal: {color: webtop.getGrayColor(),lineStyle:{width:1}}},
                    data: yAxis,
                },
                {
                    name: lang.targetLine,
                    type: 'line',
                    symbol: 'none',
                    itemStyle: {normal: {color: webtop.getRedColor(),lineStyle:{width:1}}},
                    stack: 'targeLine',
                    data: targetLineYAxis,
                },
            ]
        };

        myChart.setOption(option);
        if(getClickedStatisticBeginTime){
            myChart.on('click', function (params) {
                getClickedStatisticBeginTime(params)
            });
        }
    }
}

export default reduxUtility.connectComponent({
    component: CIIChart,
    stateProps: [
        'lang'
    ],
    actionProps: [
        
    ]
});