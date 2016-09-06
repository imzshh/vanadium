/**
 * Created by jianglei on 2016/4/27.
 */
import React, {Component, PropTypes} from 'react';
import echarts, {line, bar} from 'echarts';
import * as webtop from '../utilities/webtopUtility';

class CIIChart extends Component {
    render() {
        let divStyle = {
            height: 'calc(100vh - 310px)',
            minHeight: 300
        };
        return <div ref="container" style={divStyle}></div>
    }

    shouldComponentUpdate(nextProps, nextState) {
        return (nextProps.ciiData != this.props.ciiData && nextProps.ciiData != undefined) || nextProps.targetLineValue != this.props.targetLineValue;
    }

    componentDidUpdate() {
        const myChart = echarts.init(this.refs.container);
        window.addEventListener('resize', function () {
            myChart.resize();
        });
        const {ciiData, targetLineValue, lang, getClickedStatisticBeginTime,animation} =this.props;
        if (!ciiData) {
            return;
        }
        let xAxis = [], yAxis = [], targetLineYAxis = [];
        ciiData.forEach(value=> {
            let date = value.beginTime.substring(0,10) + ' ' + value.beginTime.substring(11,19);
            xAxis.push(date);
            let ciiValue =  value.ciiValue.toFixed(2);
            let colorVal = webtop.getGreenColor();
            if(ciiValue>targetLineValue){
                colorVal = webtop.getRedColor();
            }
            yAxis.push({value: ciiValue, itemStyle: {normal: {color: colorVal}}});
            targetLineYAxis.push(targetLineValue);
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
                }
            ],
            series: [
                {
                    name: "CII",
                    type: 'line',
                    stack: 'chart',
                    symbol: 'circle',
                    symbolSize: 6,
                    showAllSymbol:true,
                    itemStyle: {normal: {color: webtop.getGreyishColor()}},
                    data: yAxis,
                },
                {
                    name: lang.targetLine,
                    type: 'line',
                    symbol: 'none',
                    itemStyle: {normal: {color: webtop.getRedColor(),lineStyle:{width:1}}},
                    stack: 'targeLine',
                    data: targetLineYAxis,
                },
            ]
        };

        myChart.setOption(option);
        myChart.on('click', function (params) {
            getClickedStatisticBeginTime(params.name)
        });
    }

}
module.exports = CIIChart;