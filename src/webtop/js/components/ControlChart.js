/**
 * Created by benyue.liu on 2016/6/1.
 */
import React, {Component, PropTypes} from 'react';
import echarts, {line, bar} from 'echarts';
import {Card,Spin} from 'antd';
import * as webtop from '../utilities/webtopUtility';

class ControlChart extends Component {

    render(){
        let {data,lang,style,cancelCard} = this.props;
        if(!data){
            return (
                <div className='v-init-loading'>
                    {lang.pleaseWaitLoadingData} <Spin />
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
            height: 'calc((100vh - 310px)/2)',
            minHeight: 200
        };
        if(style){
            heightDiv = Object.assign({},heightDiv,style);
        }
        const placeholderDiv = {
            display: 'inline-block',
            height: '10px',
            width: '10px'
        };
        const exportUrl =`/export/ControlChartExport?PartId=${this.props.partId}&PointId=${this.props.pointId}&subGroupCapacity=${this.props.subGroupCapacity}
        &ControlMode=${this.props.controlChartModes}&Codes=${this.props.sampleSettings.codes}
        &Limit=${this.props.sampleSettings.limit}&timeFrom=${this.props.sampleSettings.timeFrom}&timeTo=${this.props.sampleSettings.timeTo}`;
        const topHtml = <a href={exportUrl}>{lang.export}</a>;
        return (
            <div onClick={this.handleViewControlChartClick.bind(this)}>
                {
                    cancelCard ?
                        <div ref="topChart" style={heightDiv}></div> :
                        <Card title={topTitle} extra={topHtml}>
                            <div ref="topChart" style={heightDiv}></div>
                        </Card>
                }
                {
                    cancelCard ?
                        <div style={placeholderDiv}></div> : ''
                }
                {
                    cancelCard ?
                        <div ref="bottomChart" style={heightDiv}></div> :
                        <Card title={bottomTitle} style={{marginTop: 10}}>
                            <div ref="bottomChart" style={heightDiv}></div>
                        </Card>
                }
            </div>
        )
    }

    handleViewControlChartClick(e){
        const {onClick} = this.props;
        if(onClick){
            onClick(e);
        }
    }

    componentDidMount(){
        this.refreshChart();
        this.handleWindowResizeListenEvent = () => {
            const topChart = this.topChart;
            const bottomChart = this.bottomChart;
            if(topChart){
                topChart.resize();
            }
            if(bottomChart){
                bottomChart.resize();
            }
        };
        webtop.addEventHandler('resize',this.handleWindowResizeListenEvent);
    }

    componentDidUpdate(nextProps) {
        if (nextProps.data != this.props.data) {
            this.refreshChart();
        }
    }

    componentWillUnmount(){
        if(this.handleWindowResizeListenEvent && typeof this.handleWindowResizeListenEvent === 'function'){
            webtop.removeEventHandler('resize',this.handleWindowResizeListenEvent);
        }
    }

    refreshChart() {
        const {data,lang,onDbClick,animation,chartSet} = this.props;
        const topChart = this.topChart = echarts.init(this.refs.topChart);
        const bottomChart = this.bottomChart = echarts.init(this.refs.bottomChart);
        let yTopAxis = [],topUpperLimit = [],topLowerLimit = [],topCenter = [],topSubGroupCode = [],topTitle = '',
            yBottomAxis = [],bottomCenter = [],bottomLowerLimit = [],bottomUpperLimit = [],bottomSubGroupCode = [],bottomTitle = '';
        let topSubGroups = [],bottomSubGroups = [];
        if(data && data.length){
            let tCenter = (data[0].lowerLimit + data[0].upperLimit)/2 ;
            topSubGroups = data[0].subGroups;
            topTitle = data[0].controlChartMode;
            topSubGroups.forEach(group => {
                let xName = lang.subGroupCode + ":" + group.name;
                topSubGroupCode.push(xName);
                topCenter.push(tCenter ? parseFloat(tCenter).toFixed(2) : tCenter);
                topLowerLimit.push(data[0].lowerLimit ? parseFloat(data[0].lowerLimit).toFixed(2) : data[0].lowerLimit);
                topUpperLimit.push(data[0].upperLimit ? parseFloat(data[0].upperLimit).toFixed(2) : data[0].upperLimit);
                let topColor = webtop.getGreenColor();
                if(data[0].lowerLimit > group.value || data[0].upperLimit < group.value){
                    topColor = webtop.getRedColor();
                }
                yTopAxis.push({value:group.value ? parseFloat(group.value).toFixed(2) : group.value, itemStyle: {normal: {color: topColor}}});
            });

            bottomSubGroups = data[1].subGroups;
            bottomTitle = data[1].controlChartMode;
            let bCenter = (data[1].lowerLimit + data[1].upperLimit)/2 ;
            bottomSubGroups.forEach(group => {
                let xname = lang.subGroupCode + ":" + group.name;
                bottomSubGroupCode.push(xname);
                bottomCenter.push(bCenter ? parseFloat(bCenter).toFixed(2) : bCenter);
                bottomLowerLimit.push(data[1].lowerLimit ? parseFloat(data[1].lowerLimit).toFixed(2) : data[1].lowerLimit);
                bottomUpperLimit.push(data[1].upperLimit ? parseFloat(data[1].upperLimit).toFixed(2) : data[1].upperLimit);
                let bottomColor = webtop.getGreenColor();
                if(data[1].lowerLimit > group.value || data[1].upperLimit < group.value){
                    bottomColor = webtop.getRedColor();
                }
                yBottomAxis.push({value:group.value ? parseFloat(group.value).toFixed(2) : group.value, itemStyle: {normal: {color: bottomColor}}});
            });
        }

        let limitStyle = {
            color: webtop.getRedColor(),
            lineStyle:{width:1}
        };

        let topOption = {
            animation: animation,
            tooltip: {
                trigger: 'axis',
                show: chartSet && chartSet.tooltip !== undefined ? chartSet.tooltip : true
            },
            grid: {
                top: '1%',
                left: '0.5%',
                right: '0.5%',
                bottom: '0.5%',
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
                    symbolSize: 0,
                    data:topCenter,
                    itemStyle: {normal: {color: webtop.getGreyishColor(),lineStyle:{width:1}}}
                },{
                    name: lang.upperControlLimit,
                    type: 'line',
                    symbol: 'none',
                    symbolSize: 0,
                    data:topUpperLimit,
                    itemStyle: {normal: limitStyle}
                },{
                    name: lang.lowerControlLimit,
                    type: 'line',
                    symbol: 'none',
                    symbolSize: 0,
                    data:topLowerLimit,
                    itemStyle: {normal: limitStyle}
                },{
                    name: topTitle,
                    type: 'line',
                    symbol: 'circle',
                    symbolSize: 6,
                    showAllSymbol:true,
                    data:yTopAxis,
                    itemStyle: {normal: {color: webtop.getGrayColor(),lineStyle:{width:1}}}
                }
            ]
        };

        let BottomOption = {
            animation: animation,
            tooltip:{
                trigger: 'axis',
                show: chartSet && chartSet.tooltip !== undefined ? chartSet.tooltip : true
            },
            grid:{
                top: '1%',
                left: '0.5%',
                right: '0.5%',
                bottom: '0.5%',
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
                    symbolSize: 0,
                    data:bottomCenter,
                    itemStyle: {normal: {color: webtop.getGreyishColor(),lineStyle:{width:1}}}
                },{
                    name: lang.upperControlLimit,
                    type: 'line',
                    symbol: 'none',
                    symbolSize: 0,
                    data:bottomUpperLimit,
                    itemStyle: {normal: limitStyle}
                },{
                    name:lang.lowerControlLimit,
                    type: 'line',
                    symbol: 'none',
                    symbolSize: 0,
                    data:bottomLowerLimit,
                    itemStyle: {normal: limitStyle}
                },{
                    name: bottomTitle,
                    type: 'line',
                    symbol: 'circle',
                    symbolSize: 6,
                    showAllSymbol:true,
                    data: yBottomAxis,
                    itemStyle: {normal: {color: webtop.getGrayColor(),lineStyle:{width:1}}}
                }
            ]
        };
        topChart.setOption(topOption);
        bottomChart.setOption(BottomOption);
        if(chartSet && chartSet.tooltip !== undefined){
            return;
        }
        if(onDbClick){
            topChart.on("click",function(value){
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
            bottomChart.on("click",function(value){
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
}

module.exports = ControlChart;