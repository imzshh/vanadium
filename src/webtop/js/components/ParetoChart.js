/**
 * Created by jianglei on 2016/4/27.
 */
import React, {Component, PropTypes} from 'react';
import echarts, {line, bar} from 'echarts';
import * as webtop from '../utilities/webtopUtility';
import {Spin} from 'antd';

class ParetoChart extends Component {
    render() {
        const {paretoData,isSpin,lang} =this.props;
        let containerStyle = {
            height: 'calc(100vh - 265px)',
            minHeight: 300
        };
        if(!paretoData && isSpin){
            return (
                <div className='v-init-loading' style={containerStyle}>
                    {lang.pleaseWaitLoadingData} <Spin />
                </div>
            )
        }
        return <div ref="container" style={containerStyle}></div>
    }

    componentDidMount(){
        this.setChartData();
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

    componentDidUpdate(nextProps) {
        if (this.props.paretoData != nextProps.paretoData) {
            this.setChartData();
        }
    }

    setChartData(){
        const {paretoData, paretoSetting, chartType,animation} =this.props;
        if(!paretoData){
            return;
        }
        if(!this.myChart){
            this.myChart = echarts.init(this.refs.container);
        }
        const myChart = this.myChart;
        let xAxis = [], yAxis = [], yLowBaseLineValue = [], yUpBaseLineValue = [], yMinValue = null;
        if (paretoData) {
            let dataPointList = paretoData.paretoChartData.dataPointList;
            let baseLineValue = paretoData.paretoChartData.baseLineValue;
            let totalCount = paretoData.totalCount, index = 0;
            let splitindex = Math.ceil(totalCount * paretoSetting.displayline / 100);
            dataPointList.forEach(data=> {
                let value = parseFloat(data.value).toFixed(2);
                yLowBaseLineValue.push(-baseLineValue);
                yUpBaseLineValue.push(baseLineValue);
                xAxis.push(data.key);
                if (splitindex == index) {
                    yAxis.push({value: value, itemStyle: {normal: {color: webtop.getBlackColor()}}});
                } else {
                    if (chartType == "Average") {
                        if (Math.abs(value) <= baseLineValue) {
                            yAxis.push({value: value, itemStyle: {normal: {color: webtop.getGreenColor()}}});
                        } else {
                            yAxis.push({value: value, itemStyle: {normal: {color: webtop.getRedColor()}}});
                        }
                    } else if (chartType == "Range" || chartType == "Sigma" || chartType == "SixSigma" || chartType == "SPEC") {
                        yMinValue = 0;
                        // 极差值、标准差的值越小越好
                        if (value <= baseLineValue) {
                            yAxis.push({value: value, itemStyle: {normal: {color: webtop.getGreenColor()}}});
                        }
                        else {
                            yAxis.push({value: value, itemStyle: {normal: {color: webtop.getRedColor()}}});
                        }
                    } else if (chartType == "CP" || chartType == "CPK") {
                        yMinValue = 0;
                        // CP、CPK的值越大越好
                        if (value >= baseLineValue) {
                            yAxis.push({value: value, itemStyle: {normal: {color: webtop.getGreenColor()}}});
                        }
                        else {
                            yAxis.push({value: value, itemStyle: {normal: {color: webtop.getRedColor()}}});
                        }
                    } else if (chartType == "PP" || chartType == "PPK") {
                        yMinValue = 0;
                        if (value >= baseLineValue) {
                            yAxis.push({value: value, itemStyle: {normal: {color: webtop.getGreenColor()}}});
                        }
                        else {
                            yAxis.push({value: value, itemStyle: {normal: {color: webtop.getRedColor()}}});
                        }
                    }
                }
                index++;
            });
        }
        let title = "";
        if (chartType == "Average") {
            title = "平均值";
        } else if (chartType == "Range") {
            title = "极差值";
        } else if (chartType == "Sigma") {
            title = "标准差";
        } else if (chartType == "SixSigma") {
            title = "6δ";
        } else if (chartType == "CP") {
            title = "Cp值";
        } else if (chartType == "PP") {
            title = "Pp值";
        } else if (chartType == "CPK") {
            title = "Cpk值";
        } else if (chartType == "PPK") {
            title = "Ppk值";
        } else if (chartType == "SPEC") {
            title = "合格率";
        }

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
                    min:yMinValue,
                }
            ],
            series: [
                {
                    name: chartType,
                    type: 'bar',
                    stack: 'report',
                    data: yAxis,
                },
                {
                    name: "upBaseline",
                    type: 'line',
                    symbol: 'none',
                    itemStyle: {normal: {color: webtop.getRedColor(),lineStyle:{width:1}}},
                    stack: 'upBaseline',
                    data: yUpBaseLineValue,
                },
                {
                    name: "lowBaseline",
                    type: 'line',
                    symbol: 'none',
                    itemStyle: {normal: {color: webtop.getRedColor(),lineStyle:{width:1}}},
                    stack: 'lowBaseline',
                    data: yLowBaseLineValue,
                }
            ]
        };

        myChart.setOption(option);
    }
}
module.exports = ParetoChart;