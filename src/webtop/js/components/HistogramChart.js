/**
 * Created by jianglei on 2016/4/27.
 */
import React, {Component, PropTypes} from 'react';
import echarts, {line, bar} from 'echarts';
import * as webtop from '../utilities/webtopUtility';
import {Spin} from 'antd';

class HistogramChart extends Component {
    render() {
        const {histogramData,lang} =this.props;
        if(!histogramData){
            return (
                <div className='v-init-loading'>
                    {lang.pleaseWaitLoadingData} <Spin />
                </div>
            )
        }
        const heightDiv = {
            height: 'calc(100vh - 240px)',
            minHeight: 300
        };
        return <div ref="container" style={heightDiv}></div>
    }

    componentDidMount(){
        if(this.refs.container){
            this.myChart = echarts.init(this.refs.container);
        }
        webtop.addEventHandler('resize', () => {
            const myChart = this.myChart;
            if(myChart){
                myChart.resize();
            }
        });
    }

    componentWillUnmount(){
        webtop.removeEventHandler('resize',()=>{});
    }

    shouldComponentUpdate(nextProps, nextState) {
        return (nextProps.histogramData != this.props.histogramData && nextProps.histogramData != undefined);
    }

    componentDidUpdate() {
        if(!this.myChart){
            this.myChart = echarts.init(this.refs.container);
        }
        const myChart = this.myChart;
        const {histogramData, lang,animation} =this.props;
        if (!histogramData) {
            return;
        }
        let xAxis = [], yAxis = [];
        histogramData.forEach(value=> {
            xAxis.push(value.text);
            yAxis.push({value: value.value, itemStyle: {normal: {color: webtop.getGreenColor()}}});
        });

        const option = {
                animation: animation,
                tooltip: {
                    trigger: 'axis'

                },
                legend: {
                    data: [],
                    orient: 'vertical',
                    left: 'right',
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
                        name: "数量",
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