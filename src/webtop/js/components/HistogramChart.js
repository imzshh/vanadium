/**
 * Created by jianglei on 2016/4/27.
 */
import React, {Component, PropTypes} from 'react';
import echarts, {line, bar} from 'echarts';
import * as webtop from '../utilities/webtopUtility';

class HistogramChart extends Component {
    render() {
        return <div ref="container" style={{height:600}}></div>
    }

    shouldComponentUpdate(nextProps, nextState) {
        return nextProps.paretoData != this.props.paretoData
            || nextProps.chartType != this.props.chartType || nextProps.orderByDesc != this.props.orderByDesc;
    }

    componentDidUpdate() {
        const myChart = echarts.init(this.refs.container);
        const {paretoData, chartType} =this.props;
        let xAxis = [], yAxis = [];

        const option = {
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
                    name: chartType,
                    type: 'bar',
                    stack: 'report',
                    data: yAxis,
                },
            ]
        };

        myChart.setOption(option);
    }

}
module.exports = HistogramChart;