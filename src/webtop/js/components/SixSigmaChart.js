/**
 * Created by Administrator on 2016/6/3 0003.
 */
import React, {Component, PropTypes} from 'react';
import echarts, {line, bar} from 'echarts';
import * as webtop from '../utilities/webtopUtility';

class SixSigmaChart extends Component {

    render(){
        return <div ref="sixSigma" style={{height:600}}></div>
    }

    shouldComponentUpadte(nextProps,nextState){
        return false;
    }

    componentDidMount(){
        this.getSixSigmaChart(this.props);
    }

    componentWillReceiveProps(nextProps){
        let {statisticPeriodType} = nextProps;
        let isUpdate = nextProps.subData != this.props.subData ||
            nextProps.showFormatter != this.props.showFormatter;
        if(statisticPeriodType == 16 || statisticPeriodType == 'any'){
            isUpdate = nextProps.data != this.props.data ||
                nextProps.showFormatter != this.props.showFormatter;
        }
        if(!isUpdate){
            return;
        }
        this.getSixSigmaChart(nextProps);
    }

    getSixSigmaChart(nowProps){
        console.log(111);
        let {data,subData,showFormatter,showType} = nowProps;
        console.log("data",data);
        console.log("subData",subData);
        if(!data){
            return;
        }
        let myChart =  echarts.init(this.refs.sixSigma);
        let legend = [],series = [],xAxis = [];
        data.forEach((menu,index) => {
            legend.push(menu.name);
            let items = menu.items;
            let yAxis = [];
            items.forEach((item,i) => {
                let dateTime = item.time.split("T");
                let xData = dateTime[0];
                if(showType == 8 || showType == 'monthly'){
                    xData = dateTime[0].substring(0,7);
                }else if(showType == 1 || showType == 'hourly'){
                    if( i >= 25 ){
                        return;
                    }
                    xData = dateTime[1].substring(0,8);
                }
                if(index == 0){
                    xAxis.push(xData);
                }
                yAxis.push(item.value);
            });
            if(subData){
                subData.forEach((subMenu,subIndex) => {
                    if(index == subIndex){
                        let subItems = subMenu.items;
                        subItems.forEach(subItem => {
                            let subDateTime = subItem.time.split("T");
                            let xSubData = subDateTime[0];
                            if(showType == 2 || showType == 'daily'){
                                xSubData = subDateTime[1].substring(0,8);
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
            if(menu.name == "6σ>4"){
                colorBar = webtop.getRedColor();
            }else if(menu.name == "4>6σ>3"){
                colorBar = webtop.getYellowColor();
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

        if(showFormatter == "showPercentage"){
            series = this.getPercentData(series);
        }

        let option = {
            tooltip: {
                trigger: 'axis'
            },
            legend: {
                orient: 'horizontal',
                x: "center",
                data: legend
            },
            xAxis: {
                type: 'category',
                axisLabel:{
                    rotate: -60,
                    interval: 0,
                    textStyle: {
                        fontSize: "5px"
                    }
                },
                data:xAxis
            },
            yAxis: {
                type: 'value'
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
                            one.push(oneItem/total);
                            two.push(twoItem/total);
                            three.push(threeItem/total);
                        }else{
                            one.push(0);
                            two.push(0);
                            three.push(0);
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
}

module.exports = SixSigmaChart;