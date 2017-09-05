/**
 * Created by jianglei on 2016/4/27.
 */
import React, {Component} from 'react';
import echarts, {line, bar} from 'echarts';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import {Spin} from 'antd';

class HistogramChart extends Component {
    render() {
        const {chartData,lang,style,isSpin} =this.props;
        // if(!chartData && isSpin){
        //     return (
        //         <div className='v-init-loading'>
        //             {lang.pleaseWaitLoadingData} <Spin />
        //         </div>
        //     )
        // }
        let heightDiv = {
            height: 'calc(100vh - 240px)',
            minHeight: 300
        };
        if(style){
            heightDiv = Object.assign({},heightDiv,style);
        }
        return <div ref="container" style={heightDiv} onClick={this.handleViewHistogramChartClick.bind(this)}></div>
    }

    handleViewHistogramChartClick(e){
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
        const isUpdateChart = nextProps.chartData != this.props.chartData;
        if(isUpdateChart){
            this.setChart();
        }
        this.myChart && this.myChart.resize();
    }

    setChart(){
        const myChart = this.myChart = echarts.init(this.refs.container);
        const {chartData,lang,animation,chartSet} =this.props;
        const {tooltip} = chartSet || {};
        let xAxis = [], yAxis = [];
        if (chartData) {
            chartData.forEach(value=> {
                xAxis.push(value.text);
                yAxis.push({value: value.value, itemStyle: {normal: {color: webtop.getGreenColor()}}});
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
                    min: 0
                }
            ],
            series: [
                {
                    name: lang.amount,
                    type: 'bar',
                    stack: 'report',
                    data: yAxis,
                },
            ]
        };

        myChart.setOption(option);
    }

}

export default reduxUtility.connectComponent({
    component: HistogramChart,
    stateProps: [
        'lang'
    ],
    actionProps: [
        
    ]
});