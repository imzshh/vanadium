/**
 * Created by benyue.liu on 2016/6/1.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {message} from 'antd';
import echarts, {line, bar} from 'echarts';

class ControlChart extends Component {

    render(){

        let heightDiv = {
            height: 500
        };

        return (
            <div>
                <div ref="topChart" style={heightDiv}></div>
                <div ref="bottomChart" style={heightDiv}></div>
            </div>
        )
    }

    shouldComponentUpdate(nextProps, nextState) {
        return nextProps.data != this.props.data && nextProps.data != undefined;
    }

    componentDidUpdate() {
        const {data,lang,onDbClick} =this.props;
        const topChart = echarts.init(this.refs.topChart);
        const bottomChart = echarts.init(this.refs.bottomChart);

        let yTopAxis = [],topUpperLimit = [],topLowerLimit = [],topContre = [],topSubGroupCode = [],topTitle = lang.averageControlChart,
            yBottomAxis = [],bottomContre = [],bottomLowerLimit = [],bottomUpperLimit = [],bottomSubGroupCode = [],bottomTitle = lang.rangeControlChart;
        if (!data) {
            return;
        }
        let tContre = (data[0].lowerLimit + data[0].upperLimit)/2 ;
        let topSubGroups = data[0].subGroups;
        if(data[0].controlChartMode == "Individual"){
            topTitle = lang.IndividualControlChart;
        }
        topSubGroups.forEach((group,index) => {
            let xname = lang.subGroupCode + ":" + index;
            topSubGroupCode.push(xname);
            topContre.push(tContre);
            topLowerLimit.push(data[0].lowerLimit);
            topUpperLimit.push(data[0].upperLimit);
            yTopAxis.push(group.value);
        });

        let bottomSubGroups = data[1].subGroups;
        if(data[1].controlChartMode == "StandardDeviation"){
            bottomTitle = lang.sigmaControlChart;
        }else if(data[1].controlChartMode == "MovingRange"){
            bottomTitle = lang.movingRangeControlChart;
        }
        let bContre = (data[1].lowerLimit + data[1].upperLimit)/2 ;
        bottomSubGroups.forEach((group,index) => {
            let xname = lang.subGroupCode + ":" + index;
            bottomSubGroupCode.push(xname);
            bottomContre.push(bContre);
            bottomLowerLimit.push(data[1].lowerLimit);
            bottomUpperLimit.push(data[1].upperLimit);
            yBottomAxis.push(group.value);
        });

        let topOption = {
            title: {
                text: topTitle,
                x: 'center'
            },
            tooltip: {
                trigger: 'axis'
            },
            grid: {
                left: '3%',
                right: '3%',
                bottom: '3%',
                containLabel: true
            },
            xAxis: {
                    type: 'category',
                    show:false,
                    data:topSubGroupCode
                },
            yAxis:{
                    type: 'value'
                },
            series: [
                {
                    name: "-" + lang.contreLine,
                    type: 'line',
                    stack: 'contre',
                    data:topContre,
                    itemStyle: {normal: {color: 'yellow'}}
                },{
                    name: "-" + lang.upperControlLimit,
                    type: 'line',
                    stack: 'upper',
                    data:topUpperLimit,
                    itemStyle: {normal: {color: 'red'}}
                },{
                    name: "-" + lang.lowerControlLimit,
                    type: 'line',
                    stack: 'lower',
                    data:topLowerLimit,
                    itemStyle: {normal: {color: 'red'}}
                },{
                    name: "-point_value",
                    type: 'line',
                    stack: 'point',
                    data:yTopAxis,
                    itemStyle: {normal: {color: 'green'}}
                }
            ]
        };

        let BottomOption = {
            title: {
                text: bottomTitle,
                x: 'center'
            },
            tooltip:{
                trigger: 'axis'
            },
            grid:{
                left: '3%',
                right: '3%',
                bottom: '3%',
                containLabel: true
            },
            xAxis:{
                    type: 'category',
                    show:false,
                    data:bottomSubGroupCode
                },
            yAxis: {
                    type: 'value'
                },
            series: [
                {
                    name: "-" + lang.contreLine,
                    type: 'line',
                    stack: 'contre',
                    data:bottomContre,
                    itemStyle: {normal: {color: 'yellow'}}
                },{
                    name: "-" + lang.upperControlLimit,
                    type: 'line',
                    stack: 'upper',
                    data:bottomUpperLimit,
                    itemStyle: {normal: {color: 'red'}}
                },{
                    name: "-" + lang.lowerControlLimit,
                    type: 'line',
                    stack: 'lower',
                    data:bottomLowerLimit,
                    itemStyle: {normal: {color: 'red'}}
                },{
                    name: '-point_value',
                    type: 'line',
                    stack: 'point',
                    data: yBottomAxis,
                    itemStyle: {normal: {color: 'green'}}
                }
            ]
        };
        topChart.setOption(topOption);
        topChart.on("dblclick",function(value){
            topSubGroups.forEach((group,index) => {
                let arrayIndex = value.dataIndex;
                if(arrayIndex == index){
                    let obj = {
                        visible: true,
                        subGroup: group,
                        subGroupCode: arrayIndex
                    };
                    onDbClick(obj);
                }
            });
        });
        bottomChart.setOption(BottomOption);
        bottomChart.on("dblclick",function(value){
            bottomSubGroups.forEach((group,index) => {
                let arrayIndex = value.dataIndex;
                if(arrayIndex == index){
                    let obj = {
                        visible: true,
                        subGroup: group,
                        subGroupCode: arrayIndex
                    };
                    onDbClick(obj);
                }
            });
        });
    }
}

module.exports = ControlChart;