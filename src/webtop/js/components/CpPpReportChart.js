/**
 * Created by jianglei on 2016/4/6.
 */
import React, {Component} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import DateTime from '../utilities/DateTime';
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
        const {chartData,chartSet,subChartData} =this.props;
        const {isLabel,showFormatter='percentage',statisticPeriodType} = chartSet || {};
        const nextChartSet = nextProps.chartSet;
        let isUpdate = nextProps.subChartData != subChartData ||
            isLabel != nextChartSet.isLabel ||
            nextChartSet.showFormatter != showFormatter;
        if(statisticPeriodType == 16){
            isUpdate = nextProps.chartData != chartData || isUpdate;
        }
        if(isUpdate){
            this.setChart();
        }
    }

    setChart(){
        const {chartData,subChartData,lang,chartSet,grid,animation} = this.props;
        const {showFormatter,showType,spec,reject,statisticPeriodType,
            showXAxis,tooltip,reportStatType} = chartSet || {};
        const myChart = this.myChart = echarts.init(this.refs.container);
        let legend = [],series = [],xAxis = [],yMinValue = null,yMaxValue = null,bottomMargin = '50px';
        if(chartData){
            chartData.forEach((menu,index) => {
                legend.push(menu.name);
                let statistics = menu.statistics;
                let yAxis = [];
                statistics.forEach((item,i) => {
                    let dateTime = item.beginTime ? DateTime.parse(item.beginTime).toString() : "";
                    let xData = dateTime.substring(0,10);
                    if(showType == 8 || showType == 'monthly'){
                        bottomMargin = '100px';
                        xData = dateTime.substring(0,7);
                    }else if(showType == 1 || showType == 'hourly'){
                        bottomMargin = '100px';
                        xData = dateTime;
                    }else if(showType == 4 || showType == 'weekly'){
                        xData = 'WK'+ this.getWeekNumber(dateTime);
                    }

                    if(index == 0){
                        xAxis.push(xData);
                    }
                    yAxis.push(item.value);
                });
                if(subChartData && statisticPeriodType != 16){
                    subChartData.forEach((subMenu,subIndex) => {
                        if(index == subIndex){
                            let subItems = subMenu.statistics;
                            subItems.forEach(subItem => {
                                let subDateTime = subItem.beginTime ? DateTime.parse(subItem.beginTime).toString() : "";
                                let xSubData = subDateTime.substring(0,10);
                                if(showType == 2 || showType == 'daily'){
                                    xSubData = subDateTime;
                                    bottomMargin = '100px';
                                }else if(showType == 4 || showType == 'weekly'){
                                    let dateArray = (subDateTime.substring(0,10)).split('-');
                                    let day = new Date(parseInt(dateArray[0]),parseInt(dateArray[1])-1,parseInt(dateArray[2])).getDay();
                                    let week = lang.week;
                                    xSubData = 'WK' + this.getWeekNumber(subDateTime) + '/' + week[day];
                                }
                                if(subIndex == 0){
                                    xAxis.push(xSubData);
                                }
                                yAxis.push(subItem.value);
                            });
                        }
                    });
                }
                let colorBar = webtop.getGreenColor();
                const reportName = reportStatType ? reportStatType.toLocaleUpperCase() : reportStatType;
                if(menu.name == `${reportName}≥${reject}`){
                    colorBar = webtop.getGreenColor();
                }else if(menu.name == `${reject}>${reportName}≥${spec}`){
                    colorBar = webtop.getYellowColor();
                }else if(menu.name == `${spec}>${reportName}`){
                    colorBar = webtop.getRedColor();
                }
                let obj = {
                    name: menu.name,
                    type: 'bar',
                    stack: 'abc',
                    data: yAxis,
                    itemStyle: {
                        normal: {
                            color: colorBar
                        }
                    }
                };
                series.push(obj);
            });

            if(showFormatter == "percentage"){
                series = this.getPercentData(series);
                yMinValue = 0;
                yMaxValue = 100;
            }
        }

        let optionGrid = {
            left: '1%',
            right: '1%',
            bottom: bottomMargin,
            containLabel: true
        };
        if(grid){
            optionGrid = Object.assign({},optionGrid,grid);
        }
        let option = {
            animation: animation,
            tooltip: {
                trigger: 'axis',
                show: tooltip !== undefined ? tooltip : true
            },
            legend: {
                orient: 'horizontal',
                selectedMode: false,
                x: "center",
                data: legend
            },
            grid: optionGrid,
            xAxis: {
                type: 'category',
                show: showXAxis !== undefined ? showXAxis : true,
                axisLabel:{
                    rotate: 65,
                    interval: 0,
                    textStyle: {
                        fontSize: 2
                    }
                },
                data:xAxis
            },
            yAxis: {
                type: 'value',
                scale: true,
                min: yMinValue,
                max: yMaxValue
            },
            series: series
        };
        myChart.setOption(option);
    }

    getPercentData(data){
        if(!data || !data.length){
            return;
        }
        let yAxisOne = data[0].data;
        let yAxisTwo = data[1].data;
        let yAxisThree = data[2].data;
        let one = [];
        let two = [];
        let three = [];
        yAxisOne.forEach((oneItem,oneIndex) => {
            yAxisTwo.forEach((twoItem,twoIndex) => {
                yAxisThree.forEach((threeItem,threeIndex) => {
                    if(oneIndex == twoIndex && oneIndex == threeIndex && threeIndex == twoIndex){
                        let total = oneItem + twoItem + threeItem;
                        if(total){
                            one.push(((oneItem/total) * 100).toFixed(2));
                            two.push(((twoItem/total) * 100).toFixed(2));
                            three.push(((threeItem/total) * 100).toFixed(2));
                        }else{
                            one.push(0.00);
                            two.push(0.00);
                            three.push(0.00);
                        }
                    }
                });
            });
        });
        data[0].data = one;
        data[1].data = two;
        data[2].data = three;
        return data;
    }

    getWeekNumber(date){
        if(!date){
            return;
        }
        date = date.substring(0,10);
        let dateArray = date.split('-');
        let year = parseInt(dateArray[0]);
        let month = parseInt(dateArray[1]);
        let days = parseInt(dateArray[2]);
        let isLeapYear = (year % 400 == 0) || (year % 4 == 0 && year % 100 != 0);
        let yearFirstDay = new Date(year, 0, 1).getDay() || 7;
        let monthDays = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
        if(isLeapYear){
            monthDays[1] = 29;
        }

        monthDays.forEach((day,index) => {
            if(index >= month - 1){
                return;
            }
            days += day;
        });
        let week = null;
        if (yearFirstDay + days > 365 || yearFirstDay == 1) {
            week = 1;
        } else {
            days -= (7 - yearFirstDay + 1);
            week = Math.ceil(days / 7) + 1;
        }
        return week;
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