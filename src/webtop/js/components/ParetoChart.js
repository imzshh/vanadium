/**
 * Created by jianglei on 2016/4/27.
 */
import React, {Component, PropTypes} from 'react';
import echarts, {line, bar} from 'echarts';
import * as webtop from '../utilities/webtopUtility';

class ParetoChart extends Component {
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
        if (paretoData) {
            let dataPointList = paretoData.dataPointList;
            let baseLineValue = paretoData.baseLineValue;
            dataPointList.forEach(data=> {
                xAxis.push(data.key);
                let value = data.value.toFixed(2);
                if (chartType == "Average") {
                    if ((Math.abs(value) <= baseLineValue)) {
                        yAxis.push({value: value, itemStyle: {normal: {color: webtop.getGreenColor()}}});
                    } else {
                        yAxis.push({value: value, itemStyle: {normal: {color: webtop.getRedColor()}}});
                    }
                } else if (chartType == "Range" || chartType == "Sigma" || chartType == "SixSigma") {
                    // 极差值、标准差的值越小越好
                    if (value <= baseLineValue) {
                        yAxis.push({value: value, itemStyle: {normal: {color: webtop.getGreenColor()}}});
                    }
                    else {
                        yAxis.push({value: value, itemStyle: {normal: {color: webtop.getRedColor()}}});
                    }
                } else if (chartType == "CP" || chartType == "CPK") {
                    // CP、CPK的值越大越好
                    if (value >= baseLineValue) {
                        yAxis.push({value: value, itemStyle: {normal: {color: webtop.getGreenColor()}}});
                    }
                    else {
                        yAxis.push({value: value, itemStyle: {normal: {color: webtop.getRedColor()}}});
                    }
                } else if (chartType == "PP" || chartType == "PPK") {
                    if (value >= baseLineValue) {
                        yAxis.push({value: value, itemStyle: {normal: {color: webtop.getGreenColor()}}});
                    }
                    else {
                        yAxis.push({value: value, itemStyle: {normal: {color: webtop.getRedColor()}}});
                    }
                }
            });
        }
        let title = "";
        if (chartType == "Average") {
            title = "平均值";
        } else if (chartType == "Range") {
            title = "极差值";
        } else if (chartType == "Sigma") {
            title = "标准差";
        } else if (chartType == "SixSigma") {
            title = "6δ";
        } else if (chartType == "CP") {
            title = "Cp值";
        } else if (chartType == "PP") {
            title = "Pp值";
        } else if (chartType == "CPK") {
            title = "Cpk值";
        } else if (chartType == "PPK") {
            title = "Ppk值";
        } else if (chartType == "SPEC") {
            title = "合格率";
        }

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
                    min:0,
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
module.exports = ParetoChart;