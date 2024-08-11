/**
 * Created by Administrator on 2016-7-11.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import * as rendererUtility from '../utilities/rendererUtility';
import DateTime from '../utilities/DateTime';

class CorrelationTrendChart extends Component {
    render() {
        const { style } = this.props;
        let divStyle = {
            height: 'calc(100vh - 310px)',
            minHeight: 300,
        };
        if (style) {
            divStyle = Object.assign({}, divStyle, style);
        }
        return <div ref="container" style={divStyle} onClick={this.handleViewCorrelationTrendChartClick.bind(this)}></div>;
    }

    handleViewCorrelationTrendChartClick(e) {
        const { onClick } = this.props;
        if (onClick) {
            onClick(e);
        }
    }

    componentDidMount() {
        this.setChart();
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
        const { isShowEmpty } = chartSet || {};
        const nextChartSet = nextProps.chartSet || {};
        let isUpdateChart = chartData != nextProps.chartData || isShowEmpty != nextChartSet.isShowEmpty;
        if (isUpdateChart) {
            this.setChart();
        }
        this.myChart && this.myChart.resize();
    }

    setChart() {
        const { chartData, animation, chartSet } = this.props;
        const { isShowEmpty, tooltip } = chartSet || {};
        const myChart = (this.myChart = rendererUtility.renderChart(this.refs.container, 'canvas'));
        let series = [],
            xAxis = [],
            legendData = [];
        let hasChartData = false;
        if (chartData) {
            const { dimensions, cycles, metrics } = chartData;
            if (!cycles.length || !metrics.length) {
                return;
            }
            const cycleObj = this.getCycleData(cycles);
            const dimensionData = this.getDimensionData(dimensions);
            const dimensionObj = dimensionData.dimensionObj;
            legendData = dimensionData.legendData;

            cycles.forEach((cycle) => {
                xAxis.push(cycle.code + ' / ' + cycle.startedAt);
            });

            metrics.forEach((metric) => {
                const currentCycle = cycleObj['cycle_' + metric.cycleId];
                let deviation = metric.deviation;
                if (currentCycle) {
                    if ((metric.flag == 0 || metric.flag == 2) && !isShowEmpty) {
                        return;
                    }
                    if (dimensionObj['dimension_' + metric.dimensionId]) {
                        if (metric.flag == 0 || metric.flag == 2) {
                            deviation = '';
                        }
                        hasChartData = true;
                        dimensionObj['dimension_' + metric.dimensionId].data.push(deviation);
                    }
                }
            });

            dimensions.forEach((item) => {
                if (dimensionObj['dimension_' + item.id]) {
                    series.push(dimensionObj['dimension_' + item.id]);
                }
            });
        }

        const option = {
            animation: animation,
            tooltip: {
                trigger: 'axis',
                show: tooltip !== undefined ? tooltip : true,
            },
            legend: {
                data: legendData,
                orient: 'horizontal',
                selectedMode: false,
                left: 'center',
            },
            grid: {
                left: 5,
                right: 5,
                bottom: 5,
                containLabel: true,
            },
            xAxis: [
                {
                    type: 'category',
                    show: false,
                    data: xAxis,
                },
            ],
            yAxis: [
                {
                    type: 'value',
                    min: hasChartData ? null : 0,
                    max: hasChartData ? null : 1,
                },
            ],
            series: series,
        };

        myChart.setOption(option);
    }

    getCycleData(cycles) {
        const cycleObj = {};
        cycles &&
            cycles.forEach((item) => {
                let date = item.startedAt ? DateTime.parse(item.startedAt).toString() : '';
                cycleObj['cycle_' + item.id] = {
                    startedAt: date,
                    code: item.code,
                };
            });
        return cycleObj;
    }

    getDimensionData(dimensions) {
        const dimensionObj = {};
        const legendData = [];
        dimensions &&
            dimensions.forEach((dimension) => {
                legendData.push(dimension.name);
                dimensionObj['dimension_' + dimension.id] = {
                    name: dimension.name,
                    type: 'line',
                    symbol: 'circle',
                    symbolSize: 6,
                    showAllSymbol: true,
                    data: [],
                };
            });
        return { dimensionObj, legendData };
    }
}

export default reduxUtility.connectComponent({
    component: CorrelationTrendChart,
    stateProps: ['lang'],
    actionProps: [],
});
