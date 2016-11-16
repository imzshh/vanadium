/**
 * Created by jianglei on 2016/4/6.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import echarts, {line, bar} from 'echarts';
import {Spin} from 'antd';

class CpPpReportChart extends Component {

    render() {
        const {chartData,lang,style,isSpin} =this.props;
        // if(!chartData && isSpin){
        //     return (
        //         <div className='v-init-loading'>
        //             {lang.pleaseWaitLoadingData} <Spin />
        //         </div>
        //     )
        // }
        let containerStyle = {
            height: 'calc(100vh - 260px)',
            minHeight: 300
        };
        if(style){
            containerStyle = Object.assign({},containerStyle,style);
        }
        return <div ref="container" style={containerStyle} onClick={this.handleViewCpPpReportChartClick.bind(this)}></div>
    }

    handleViewCpPpReportChartClick(e){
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
        if(this.handleWindowResizeListenEvent && typeof this.handleWindowResizeListenEvent === "function"){
            webtop.removeEventHandler('resize',this.handleWindowResizeListenEvent);
        }
    }

    componentDidUpdate(nextProps,nextState) {
        const {chartData,chartSet} =this.props;
        const {stackedBarDisplayType,isLabel} = chartSet || {};
        const nextChartSet = nextProps.chartSet;
        const isUpdateChart = chartData != nextProps.chartData ||
            stackedBarDisplayType != nextChartSet.stackedBarDisplayType ||
            isLabel != nextChartSet.isLabel;
        if(isUpdateChart){
            this.setChart();
        }
    }

    setChart(){
        const myChart = this.myChart = echarts.init(this.refs.container);
        const {chartData,animation,chartSet,grid} = this.props;
        const {reportStatType,stackedBarDisplayType,isLabel,tooltip,showXAxis} = chartSet || {};
        let xAxis = [], yAxisGreen = [], yAxisYellow = [], yAxisRed = [],yMinValue = null,yMaxValue = null, barName;
        if (reportStatType == 0) {
            barName = 'CP';
        } else if (reportStatType == 1) {
            barName = 'CPK';
        } else if (reportStatType == 2) {
            barName = 'PP';
        } else if (reportStatType == 3) {
            barName = 'PPK';
        }
        if(chartData){
            chartData.forEach(row=> {
                let isShowGreenLabel = true, isShowYellowLabel = true, isShowRedLabel = true, valueGreen = row.valueGreen,
                    valueYellow = row.valueYellow, valueRed = row.valueRed, total = valueGreen + valueYellow + valueRed, lableFormatter;

                if (row.valueGreen == '0') {
                    isShowGreenLabel = false;
                }
                if (row.valueYellow == '0') {
                    isShowYellowLabel = false;
                }
                if (row.valueRed == '0') {
                    isShowRedLabel = false;
                }

                if (stackedBarDisplayType == '1' && total != 0) {
                    valueGreen = (valueGreen * 100 / total).toFixed(2);
                    valueYellow = (valueYellow * 100 / total).toFixed(2);
                    valueRed = (valueRed * 100 / total).toFixed(2);
                    lableFormatter = '{c}%';
                    yMinValue = 0;
                    yMaxValue = 100;
                } else if (stackedBarDisplayType == '1' && total == 0) {
                    valueGreen = 0;
                    valueYellow = 0;
                    valueRed = 0;
                    lableFormatter = '';
                } else {
                    lableFormatter = '{c}';
                }
                if(!isLabel){
                    isShowGreenLabel = false;
                    isShowYellowLabel = false;
                    isShowRedLabel = false;
                }
                xAxis.push(row.name);
                yAxisGreen.push({
                    value: valueGreen, label: {
                        normal: {
                            show: isShowGreenLabel,
                            textStyle: {
                                color: webtop.getBlackColor()
                            },
                            formatter: lableFormatter,
                        }
                    }
                });
                yAxisYellow.push({
                    value: valueYellow, label: {
                        normal: {
                            show: isShowYellowLabel,
                            textStyle: {
                                color: webtop.getBlackColor()
                            },
                            formatter: lableFormatter,
                        }
                    }
                });
                yAxisRed.push({
                    value: valueRed, label: {
                        normal: {
                            show: isShowRedLabel,
                            textStyle: {
                                color: webtop.getBlackColor()
                            },
                            formatter: lableFormatter,
                        }
                    }
                });
            });
        }
        let optionGrid = {
            left: '1%',
            right: '1%',
            bottom: '1%',
            containLabel: true
        };
        if(grid){
            optionGrid = Object.assign({},optionGrid,grid);
        }
        const option = {
            animation: animation,
            tooltip: {
                trigger: 'axis',
                show: tooltip !== undefined ? tooltip : true
            },
            legend: {
                data: [barName + '<1', '1≤' + barName + '<1.33', barName + '≥1.33'],
                orient: 'horizontal',
                selectedMode: false,
                left: 'center'
            },
            grid: optionGrid,
            xAxis: [
                {
                    type: 'category',
                    data: xAxis,
                    show: showXAxis !== undefined ? showXAxis : true
                }
            ],
            yAxis: [
                {
                    type: 'value',
                    min: yMinValue,
                    max: yMaxValue
                }
            ],
            series: [
                {
                    name: barName + '≥1.33',
                    type: 'bar',
                    stack: 'report',
                    data: yAxisGreen,
                    itemStyle: {
                        normal: {
                            color: webtop.getGreenColor(),
                        }
                    }
                },
                {
                    name: '1≤' + barName + '<1.33',
                    type: 'bar',
                    stack: 'report',
                    data: yAxisYellow,
                    itemStyle: {
                        normal: {
                            color: webtop.getYellowColor(),
                        }
                    }
                },
                {
                    name: barName + '<1',
                    type: 'bar',
                    stack: 'report',
                    data: yAxisRed,
                    itemStyle: {
                        normal: {
                            color: webtop.getRedColor(),
                        }
                    }
                }
            ]
        };

        myChart.setOption(option);
    }
}

export default reduxUtility.connectComponent({
    component: CpPpReportChart,
    stateProps: [
        'lang',
    ],
    actionProps: [
        'setError'
    ]
});