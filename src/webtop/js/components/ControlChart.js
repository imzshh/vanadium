/**
 * Created by benyue.liu on 2016/6/1.
 */
import React, {Component, PropTypes} from 'react';
import echarts, {line, bar} from 'echarts';
import {Card,Spin} from 'antd';
import * as webtop from '../utilities/webtopUtility';

class ControlChart extends Component {

    render(){
        let {data,lang} = this.props;
        if(!data){
            return (
                <div className='v-init-loading'>
                    请稍后，数据正在加载中 <Spin />
                </div>
            )
        }
        let topTitle = lang.averageControlChart;
        let bottomTitle = lang.rangeControlChart;
        if(data&&data.length == 2){
            if(data[0].controlChartMode == "Individual"){
                topTitle = lang.IndividualControlChart;
            }
            if(data[1].controlChartMode == "StandardDeviation"){
                bottomTitle = lang.sigmaControlChart;
            }else if(data[1].controlChartMode == "MovingRange"){
                bottomTitle = lang.movingRangeControlChart;
            }
        }
        let heightDiv = {
            height: 500
        };

        return (
            <div className='v-points-right-content-chart'>
                <Card title={topTitle}>
                    <div ref="topChart" style={heightDiv}></div>
                </Card>
                <Card title={bottomTitle} style={{marginTop: 10}}>
                    <div ref="bottomChart" style={heightDiv}></div>
                </Card>
            </div>
        )
    }

    shouldComponentUpdate(nextProps, nextState){
        return false;
    }

    componentDidMount() {
        this.refreshChart(this.props);
    }

    componentWillReceiveProps(nextProps) {
        if (nextProps.data === this.props.data) {
            return;
        }
        this.refreshChart(nextProps);
    }

    refreshChart(nextProps) {
        const {data,lang,onDbClick,animation} = nextProps;
        if(!data){
            return;
        }
        const topChart = echarts.init(this.refs.topChart);
        const bottomChart = echarts.init(this.refs.bottomChart);
        window.addEventListener('resize', function () {
            topChart.resize();
            bottomChart.resize();
        });

        let yTopAxis = [],topUpperLimit = [],topLowerLimit = [],topContre = [],topSubGroupCode = [],
            yBottomAxis = [],bottomContre = [],bottomLowerLimit = [],bottomUpperLimit = [],bottomSubGroupCode = [];
        let tContre = (data[0].lowerLimit + data[0].upperLimit)/2 ;
        let topSubGroups = data[0].subGroups;
        topSubGroups.forEach(group => {
            let xname = lang.subGroupCode + ":" + group.name;
            topSubGroupCode.push(xname);
            topContre.push(tContre);
            topLowerLimit.push(data[0].lowerLimit);
            topUpperLimit.push(data[0].upperLimit);
            let topColor = webtop.getGreenColor();
            if(data[0].lowerLimit > group.value || data[0].upperLimit < group.value){
                topColor = webtop.getRedColor();
            }
            yTopAxis.push({value:group.value, itemStyle: {normal: {color: topColor}}});
        });

        let bottomSubGroups = data[1].subGroups;
        let bContre = (data[1].lowerLimit + data[1].upperLimit)/2 ;
        bottomSubGroups.forEach(group => {
            let xname = lang.subGroupCode + ":" + group.name;
            bottomSubGroupCode.push(xname);
            bottomContre.push(bContre);
            bottomLowerLimit.push(data[1].lowerLimit);
            bottomUpperLimit.push(data[1].upperLimit);
            let bottomColor = webtop.getGreenColor();
            if(data[1].lowerLimit > group.value || data[1].upperLimit < group.value){
                bottomColor = webtop.getRedColor();
            }
            yBottomAxis.push({value:group.value, itemStyle: {normal: {color: bottomColor}}});
        });
        let limitStyle = {
            color: webtop.getRedColor(),
            lineStyle:{
                width:1
            }
        };

        let topOption = {
            animation: animation,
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
                    name: lang.centreLine,
                    type: 'line',
                    symbol: 'none',
                    data:topContre,
                    itemStyle: {normal: {color: webtop.getGreyishColor()}}
                },{
                    name: lang.upperControlLimit,
                    type: 'line',
                    symbol: 'none',
                    data:topUpperLimit,
                    itemStyle: {normal: limitStyle}
                },{
                    name: lang.lowerControlLimit,
                    type: 'line',
                    symbol: 'none',
                    data:topLowerLimit,
                    itemStyle: {normal: limitStyle}
                },{
                    name: data[0].controlChartMode,
                    type: 'line',
                    symbol: 'circle',
                    symbolSize: 8,
                    showAllSymbol:true,
                    data:yTopAxis,
                    itemStyle: {normal: {color: webtop.getGrayColor()}}
                }
            ]
        };

        let BottomOption = {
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
                    name:  lang.centreLine,
                    type: 'line',
                    symbol: 'none',
                    data:bottomContre,
                    itemStyle: {normal: {color: webtop.getGreyishColor()}}
                },{
                    name: lang.upperControlLimit,
                    type: 'line',
                    symbol: 'none',
                    data:bottomUpperLimit,
                    itemStyle: {normal: limitStyle}
                },{
                    name:lang.lowerControlLimit,
                    type: 'line',
                    symbol: 'none',
                    data:bottomLowerLimit,
                    itemStyle: {normal: limitStyle}
                },{
                    name: data[1].controlChartMode,
                    type: 'line',
                    symbol: 'circle',
                    symbolSize: 8,
                    showAllSymbol:true,
                    data: yBottomAxis,
                    itemStyle: {normal: {color: webtop.getGrayColor()}}
                }
            ]
        };
        topChart.setOption(topOption);
        topChart.on("dblclick",function(value){
            let arrayIndex = value.dataIndex;
            topSubGroups.forEach((group,index) => {
                if(arrayIndex == index){
                    let obj = {
                        visible: true,
                        subGroup: group
                    };
                    onDbClick(obj);
                }
            });
        });
        bottomChart.setOption(BottomOption);
        bottomChart.on("dblclick",function(value){
            let arrayIndex = value.dataIndex;
            bottomSubGroups.forEach((group,index) => {
                if(arrayIndex == index){
                    let obj = {
                        visible: true,
                        subGroup: group
                    };
                    onDbClick(obj);
                }
            });
        });
    }
}

module.exports = ControlChart;