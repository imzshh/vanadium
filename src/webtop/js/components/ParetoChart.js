/**
 * Created by jianglei on 2016/4/27.
 */
import React, { Component } from 'react';
import * as objectUtility from '../utilities/objectUtility';
import * as reduxUtility from '../utilities/reduxUtility';
import * as rendererUtility from '../utilities/rendererUtility';
import * as webtop from '../utilities/webtopUtility';

class ParetoChart extends Component {
    render() {
        const { style } = this.props;
        let containerStyle = {
            height: 'calc(100vh - 265px)',
            minHeight: 300,
        };
        if (style) {
            containerStyle = Object.assign({}, containerStyle, style);
        }
        return <div ref="container" style={containerStyle} onClick={this.handleViewParetoChartClick.bind(this)}></div>;
    }

    componentDidMount() {
        this.setChartData();
        this.handleWindowResizeListenEvent = () => {
            const myChart = this.myChart;
            if (myChart) {
                myChart.resize();
            }
        };
        webtop.addEventHandler('resize', this.handleWindowResizeListenEvent);
    }

    componentWillUnmount() {
        if (this.handleWindowResizeListenEvent && typeof this.handleWindowResizeListenEvent === 'function') {
            webtop.removeEventHandler('resize', this.handleWindowResizeListenEvent);
        }
    }

    componentDidUpdate(nextProps) {
        const { chartData, chartSet } = this.props;
        const currentChartSet = chartSet && Object.assign({}, chartSet, { statisticType: null });
        const nextChartSet = nextProps.chartSet && Object.assign({}, nextProps.chartSet, { statisticType: null });
        if (chartData != nextProps.chartData || !objectUtility.isEqualObj(currentChartSet, nextChartSet)) {
            this.setChartData();
        }
        this.myChart && this.myChart.resize();
    }

    handleViewParetoChartClick(e) {
        const { onClick } = this.props;
        if (onClick) {
            onClick(e);
        }
    }

    getBaseLineValue(chartSet, paretoStatType) {
        var baseLineNames = {
            Average: 'avgLine',
            Range: 'rangeLine',
            Sigma: 'sigmaLine',
            SixSigma: 'sixSigmaLine',
            CP: 'cpLine',
            CPK: 'cpkLine',
            PP: 'ppLine',
            PPK: 'ppkLine',
            SPEC: 'specLine',
        };

        return chartSet[baseLineNames[paretoStatType]];
    }

    setChartData() {
        const { chartData, animation, lang, chartSet } = this.props;
        const { statisticType, tooltip, targetLineValue, isShowCii } = chartSet || {};
        const myChart = (this.myChart = rendererUtility.renderChart(this.refs.container, 'canvas'));
        let xAxis = [],
            yAxis = [],
            yLowBaseLineValue = [],
            yUpBaseLineValue = [],
            yMinValue = 0,
            yMaxValue = Number.MIN_VALUE,
            notNullValues = [];
        if (chartData) {
            let dataPointList = chartData;
            let baseLineValue = this.getBaseLineValue(chartSet, statisticType);
            let totalCount = dataPointList.length,
                index = 0;
            dataPointList.forEach((item) => {
                if (item.value !== null) {
                    let value = objectUtility.toFixed(item.value, 2);
                    notNullValues.push(value);
                }
            });
            if (isShowCii) {
                totalCount = notNullValues.length;
                baseLineValue = targetLineValue;
            }
            let splitIndex = Math.round((totalCount * chartSet.displayLine) / 100);
            dataPointList.forEach((data) => {
                let value = objectUtility.toFixed(data.value, 2);
                if (value > yMaxValue) {
                    yMaxValue = value;
                }
                yLowBaseLineValue.push(-baseLineValue);
                yUpBaseLineValue.push(baseLineValue);
                xAxis.push(data.key);
                if (splitIndex == index) {
                    yAxis.push({ value: value, itemStyle: { normal: { color: webtop.getBlackColor() } } });
                } else {
                    if (statisticType == 'Average') {
                        yMinValue = null;
                        if (Math.abs(value) <= baseLineValue) {
                            yAxis.push({ value: value, itemStyle: { normal: { color: webtop.getGreenColor() } } });
                        } else {
                            yAxis.push({ value: value, itemStyle: { normal: { color: webtop.getRedColor() } } });
                        }
                    } else if (statisticType == 'Range' || statisticType == 'Sigma' || statisticType == 'SixSigma') {
                        yMinValue = 0;
                        // 极差值、标准差的值越小越好
                        if (value <= baseLineValue) {
                            yAxis.push({ value: value, itemStyle: { normal: { color: webtop.getGreenColor() } } });
                        } else {
                            yAxis.push({ value: value, itemStyle: { normal: { color: webtop.getRedColor() } } });
                        }
                    } else if (statisticType == 'CP' || statisticType == 'CPK' || statisticType == 'SPEC' || statisticType == 'PP' || statisticType == 'PPK') {
                        yMinValue = 0;
                        if (statisticType == 'CPK' || statisticType == 'PPK') {
                            yMinValue = null;
                        }
                        // CP、CPK的值越大越好
                        if (value >= baseLineValue) {
                            yAxis.push({ value: value, itemStyle: { normal: { color: webtop.getGreenColor() } } });
                        } else {
                            yAxis.push({ value: value, itemStyle: { normal: { color: webtop.getRedColor() } } });
                        }
                    }
                }
                index++;
            });
        }

        const hasChartData = yAxis.length;
        const option = {
            animation: animation,
            tooltip: {
                trigger: 'axis',
                show: tooltip === undefined ? true : tooltip,
            },
            legend: {
                data: [],
                orient: 'vertical',
                left: 'right',
                selectedMode: false,
            },
            grid: {
                top: 10,
                left: 5,
                right: 5,
                bottom: 10,
                containLabel: true,
            },
            xAxis: [
                {
                    type: 'category',
                    data: xAxis,
                    show: false,
                },
            ],
            yAxis: [
                {
                    type: 'value',
                    min: hasChartData ? yMinValue : -1,
                    max: hasChartData ? null : 1,
                },
            ],
            series: [
                {
                    name: statisticType,
                    type: 'bar',
                    stack: 'report',
                    data: yAxis,
                },
            ],
        };
        if (statisticType == 'Average') {
            option.series.push({
                name: 'upBaseline',
                type: 'line',
                symbol: 'none',
                itemStyle: { normal: { color: webtop.getRedColor(), lineStyle: { width: 1 } } },
                stack: 'upBaseline',
                data: yUpBaseLineValue,
            });
            option.series.push({
                name: 'lowBaseline',
                type: 'line',
                symbol: 'none',
                itemStyle: { normal: { color: webtop.getRedColor(), lineStyle: { width: 1 } } },
                stack: 'lowBaseline',
                data: yLowBaseLineValue,
            });
        } else {
            option.series.push({
                name: 'baseline',
                type: 'line',
                symbol: 'none',
                itemStyle: { normal: { color: webtop.getRedColor(), lineStyle: { width: 1 } } },
                stack: 'baseline',
                data: yUpBaseLineValue,
            });
        }

        if (statisticType == 'SixSigma' || statisticType == 'Sigma') {
            if (yMaxValue > 15) {
                yMaxValue = 15;
            }
            option.yAxis[0].max = yMaxValue;
        }
        myChart.setOption(option);
    }
}
export default reduxUtility.connectComponent({
    component: ParetoChart,
    stateProps: ['lang'],
    actionProps: [],
});
