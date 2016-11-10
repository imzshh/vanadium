/**
 * Created by jianglei on 2016/4/27.
 */
import React, {Component, PropTypes} from 'react';
import echarts, {line, bar} from 'echarts';
import * as webtop from '../utilities/webtopUtility';
import {Spin} from 'antd';

class HistogramChart extends Component {
    render() {
        const {histogramData,lang,style} =this.props;
        // if(!histogramData){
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
        const isUpdateChart = nextProps.histogramData != this.props.histogramData;
        if(isUpdateChart){
            this.setChart();
        }
    }

    setChart(){
        const myChart = this.myChart = echarts.init(this.refs.container);
        const {histogramData, lang,animation,chartSet} =this.props;
        let xAxis = [], yAxis = [];
        if (histogramData) {
            histogramData.forEach(value=> {
                xAxis.push(value.text);
                yAxis.push({value: value.value, itemStyle: {normal: {color: webtop.getGreenColor()}}});
            });
        }

        const option = {
            animation: animation,
            tooltip: {
                trigger: 'axis',
                show: chartSet && chartSet.tooltip !== undefined ? chartSet.tooltip : true
            },
            legend: {
                data: [],
                orient: 'vertical',
                left: 'right',
                selectedMode: false,
            },
            grid: {
                top: '1%',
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
module.exports = HistogramChart;