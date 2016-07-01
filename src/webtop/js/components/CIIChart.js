/**
 * Created by jianglei on 2016/4/27.
 */
import React, {Component, PropTypes} from 'react';
import echarts, {line, bar} from 'echarts';
import * as webtop from '../utilities/webtopUtility';

class CIIChart extends Component {
    render() {
        return <div ref="container" style={{height:300}}></div>
    }

    shouldComponentUpdate(nextProps, nextState) {
        return (nextProps.ciiData != this.props.ciiData && nextProps.ciiData != undefined) || nextProps.targetLineValue != this.props.targetLineValue;
    }

    componentDidUpdate() {
        const myChart = echarts.init(this.refs.container);
        const {ciiData, targetLineValue, lang, getClickedStatisticBeginTime,animation} =this.props;
        if (!ciiData) {
            return;
        }
        let xAxis = [], yAxis = [], targetLineYAxis = [];
        ciiData.forEach(value=> {
            xAxis.push(value.beginTime);
            yAxis.push({value: value.ciiValue.toFixed(2), itemStyle: {normal: {color: webtop.getGreenColor()}}});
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
                    data: yAxis,
                },
                {
                    name: lang.targetLine,
                    type: 'line',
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