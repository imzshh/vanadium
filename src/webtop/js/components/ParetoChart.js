/**
 * Created by jianglei on 2016/4/27.
 */
import React, {Component, PropTypes} from 'react';
import echarts, {line, bar} from 'echarts';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import {Spin} from 'antd';

class ParetoChart extends Component {
    render() {
        const {paretoItems,isSpin,lang, style} =this.props;
        let containerStyle = {
            height: 'calc(100vh - 265px)',
            minHeight: 300
        };
        if(style){
            containerStyle = style;
        }
        {/*if(!paretoItems && isSpin){*/}
        //     return (
        //         <div className='v-init-loading' style={containerStyle}>
        //             {lang.pleaseWaitLoadingData} <Spin />
        //         </div>
        //     )
        // }
        return <div ref="container" style={containerStyle} onClick={this.handleViewParetoChartClick.bind(this)}></div>
    }

    componentDidMount(){
        this.setChartData();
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
        if (this.props.paretoItems != nextProps.paretoItems) {
            this.setChartData();
        }
    }

    handleViewParetoChartClick(e){
        const {onClick} = this.props;
        if(onClick){
            onClick(e);
        }
    }

    getBaseLineValue(paretoSetting, paretoStatType) {
        var baseLineNames = {
            Average: 'avgLine',
            Range: 'rangeLine',
            Sigma: 'sigmaLine',
            SixSigma: 'sixSigmaLine',
            CP: 'cpLine',
            CPK: 'cpkLine',
            PP: 'ppLine',
            PPK: 'ppkLine',
            SPEC: 'specLine',
        };

        return paretoSetting[baseLineNames[paretoStatType]];
    }

    setChartData(){
        const {paretoItems, paretoSetting, chartType,animation,lang} =this.props;
        const myChart = this.myChart = echarts.init(this.refs.container);
        let xAxis = [], yAxis = [], yLowBaseLineValue = [], yUpBaseLineValue = [], yMinValue = null;
        if (paretoItems) {
            let dataPointList = paretoItems;
            let baseLineValue = this.getBaseLineValue(paretoSetting, chartType);
            let totalCount = dataPointList.length, index = 0;
            let splitIndex = Math.ceil(totalCount * paretoSetting.displayLine / 100);
            dataPointList.forEach(data=> {
                let value = parseFloat(data.value).toFixed(2);
                yLowBaseLineValue.push(-baseLineValue);
                yUpBaseLineValue.push(baseLineValue);
                xAxis.push(data.key);
                if (splitIndex == index) {
                    yAxis.push({value: value, itemStyle: {normal: {color: webtop.getBlackColor()}}});
                } else {
                    if (chartType == "Average") {
                        if (Math.abs(value) <= baseLineValue) {
                            yAxis.push({value: value, itemStyle: {normal: {color: webtop.getGreenColor()}}});
                        } else {
                            yAxis.push({value: value, itemStyle: {normal: {color: webtop.getRedColor()}}});
                        }
                    } else if (chartType == "Range" || chartType == "Sigma" || chartType == "SixSigma") {
                        yMinValue = 0;
                        // 极差值、标准差的值越小越好
                        if (value <= baseLineValue) {
                            yAxis.push({value: value, itemStyle: {normal: {color: webtop.getGreenColor()}}});
                        }
                        else {
                            yAxis.push({value: value, itemStyle: {normal: {color: webtop.getRedColor()}}});
                        }
                    } else if (chartType == "CP" || chartType == "CPK" || chartType == "SPEC" || chartType == "PP" || chartType == "PPK") {
                        yMinValue = 0;
                        if(chartType == "CPK" || chartType == "PPK"){
                            yMinValue = null;
                        }
                        // CP、CPK的值越大越好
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
            title = lang.average;
        } else if (chartType == "Range") {
            title = lang.rangeValue;
        } else if (chartType == "Sigma") {
            title = lang.sigmaValue;
        } else if (chartType == "SixSigma") {
            title = lang.sixSigma;
        } else if (chartType == "CP") {
            title = lang.cpValue;
        } else if (chartType == "PP") {
            title = lang.ppValue;
        } else if (chartType == "CPK") {
            title = lang.cpkValue;
        } else if (chartType == "PPK") {
            title = lang.ppkValue;
        } else if (chartType == "SPEC") {
            title = lang.percentageOfPass;
        }

        const option = {
            animation: animation,
            tooltip: {
                trigger: 'axis',
                show: paretoSetting.tooltip === undefined ? true : paretoSetting.tooltip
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
                    show: false
                }
            ],
            yAxis: [
                {
                    type: 'value',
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
export default reduxUtility.connectComponent({
    component: ParetoChart,
    stateProps: [
        'lang'
    ],
    actionProps: [
    ]
});