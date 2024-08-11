/**
 * Created by benyue.liu on 2016/6/1.
 */
import React, { Component } from 'react';
import { Card, Spin } from 'antd';
import * as objectUtility from '../utilities/objectUtility';
import * as reduxUtility from '../utilities/reduxUtility';
import * as rendererUtility from '../utilities/rendererUtility';
import * as webtop from '../utilities/webtopUtility';

class ControlChart extends Component {
    render() {
        let { chartData, lang, style, cancelCard, isSpin, chartSet } = this.props;
        // if(!chartData && isSpin){
        //     return (
        //         <div className='v-init-loading'>
        //             {lang.pleaseWaitLoadingData} <Spin />
        //         </div>
        //     )
        // }
        let topTitle = lang.averageControlChart;
        let bottomTitle = lang.rangeControlChart;
        if (chartData && chartData.length == 2) {
            if (chartData[0].controlChartMode == 'Individual') {
                topTitle = lang.IndividualControlChart;
            }
            if (chartData[1].controlChartMode == 'StandardDeviation') {
                bottomTitle = lang.sigmaControlChart;
            } else if (chartData[1].controlChartMode == 'MovingRange') {
                bottomTitle = lang.movingRangeControlChart;
            }
        }
        let heightDiv = {
            height: 'calc((100vh - 310px)/2)',
            minHeight: 200,
        };
        if (style) {
            heightDiv = Object.assign({}, heightDiv, style);
        }
        const placeholderDiv = {
            display: 'inline-block',
            height: '10px',
            width: '10px',
        };
        const { timeFrom, timeTo, limit, codes, modelId, dimensionId, subGroupCapacity, controlChartModes } = chartSet || {};
        const exportUrl = `/export/dimensionControlChart?modelId=${modelId}&dimensionId=${dimensionId}&subGroupCapacity=${subGroupCapacity}&controlMode=${controlChartModes}&codes=${codes}&limit=${limit}&timeFrom=${timeFrom}&timeTo=${timeTo}`;
        const topHtml = <a href={exportUrl}>{lang.export}</a>;
        return (
            <div onClick={this.handleViewControlChartClick.bind(this)}>
                {cancelCard ? (
                    <div ref="topChart" style={heightDiv}></div>
                ) : (
                    <Card title={topTitle} extra={topHtml}>
                        <div ref="topChart" style={heightDiv}></div>
                    </Card>
                )}
                {cancelCard ? <div style={placeholderDiv}></div> : ''}
                {cancelCard ? (
                    <div ref="bottomChart" style={heightDiv}></div>
                ) : (
                    <Card title={bottomTitle} style={{ marginTop: 10 }}>
                        <div ref="bottomChart" style={heightDiv}></div>
                    </Card>
                )}
            </div>
        );
    }

    handleViewControlChartClick(e) {
        const { onClick } = this.props;
        if (onClick) {
            onClick(e);
        }
    }

    componentDidMount() {
        this.refreshChart();
        this.handleWindowResizeListenEvent = () => {
            const topChart = this.topChart;
            const bottomChart = this.bottomChart;
            if (topChart) {
                topChart.resize();
            }
            if (bottomChart) {
                bottomChart.resize();
            }
        };
        webtop.addEventHandler('resize', this.handleWindowResizeListenEvent);
    }

    componentDidUpdate(nextProps) {
        if (nextProps.chartData != this.props.chartData) {
            this.refreshChart();
        }
        this.topChart && this.topChart.resize();
        this.bottomChart && this.bottomChart.resize();
    }

    componentWillUnmount() {
        if (this.handleWindowResizeListenEvent && typeof this.handleWindowResizeListenEvent === 'function') {
            webtop.removeEventHandler('resize', this.handleWindowResizeListenEvent);
        }
    }

    refreshChart() {
        const { chartData, lang, onDbClick, animation, chartSet } = this.props;
        const { tooltip } = chartSet || {};
        const topChart = (this.topChart = rendererUtility.renderChart(this.refs.topChart, 'canvas'));
        const bottomChart = (this.bottomChart = rendererUtility.renderChart(this.refs.bottomChart, 'canvas'));
        let yTopAxis = [],
            topUpperLimit = [],
            topLowerLimit = [],
            topCenter = [],
            topSubGroupCode = [],
            topTitle = '',
            yBottomAxis = [],
            bottomCenter = [],
            bottomLowerLimit = [],
            bottomUpperLimit = [],
            bottomSubGroupCode = [],
            bottomTitle = '';
        let topSubGroups = [],
            bottomSubGroups = [];
        let topMin = null,
            topMax = null;
        let bottomMin = null,
            bottomMax = null;
        let hasTopData = false;
        let hasBottomData = false;
        if (chartData && chartData.length) {
            let tCenter = (chartData[0].lowerLimit + chartData[0].upperLimit) / 2;
            const lowerLimitTopValue = chartData[0].lowerLimit ? objectUtility.toFixed(chartData[0].lowerLimit, 2) : chartData[0].lowerLimit;
            const upperLimitTopValue = chartData[0].upperLimit ? objectUtility.toFixed(chartData[0].upperLimit, 2) : chartData[0].upperLimit;
            topSubGroups = chartData[0].subGroups;
            topTitle = chartData[0].controlChartMode;
            topSubGroups.forEach((group) => {
                let xName = lang.subGroupCode + ':' + group.name;
                topSubGroupCode.push(xName);
                topCenter.push(tCenter ? objectUtility.toFixed(tCenter, 2) : tCenter);
                topLowerLimit.push(lowerLimitTopValue);
                topUpperLimit.push(upperLimitTopValue);
                let topColor = webtop.getGreenColor();
                if (chartData[0].lowerLimit > group.value || chartData[0].upperLimit < group.value) {
                    topColor = webtop.getRedColor();
                }
                const tValue = group.value;
                if (tValue || tValue === 0) {
                    if (!topMin && topMin !== 0) {
                        topMin = chartData[0].lowerLimit;
                    }
                    if (!topMax && topMax !== 0) {
                        topMax = chartData[0].upperLimit;
                    }
                    topMin = Math.min(topMin, tValue);
                    topMax = Math.max(topMax, tValue);
                }
                hasTopData = true;
                yTopAxis.push({ value: tValue ? objectUtility.toFixed(tValue, 2) : tValue, itemStyle: { normal: { color: topColor } } });
            });
            if (topMax - tCenter >= tCenter - topMin) {
                topMin = objectUtility.toFixed(2 * tCenter - topMax - 0.1, 2);
                topMax = objectUtility.toFixed(topMax + 0.1, 2);
            } else {
                topMax = objectUtility.toFixed(2 * tCenter - topMin + 0.1, 2);
                topMin = objectUtility.toFixed(topMin - 0.1, 2);
            }

            bottomSubGroups = chartData[1].subGroups;
            bottomTitle = chartData[1].controlChartMode;
            let bCenter = (chartData[1].lowerLimit + chartData[1].upperLimit) / 2;
            const lowerLimitBottomValue = chartData[1].lowerLimit ? objectUtility.toFixed(chartData[1].lowerLimit, 2) : chartData[1].lowerLimit;
            const upperLimitBottomValue = chartData[1].upperLimit ? objectUtility.toFixed(chartData[1].upperLimit, 2) : chartData[1].upperLimit;
            bottomSubGroups.forEach((group) => {
                let xname = lang.subGroupCode + ':' + group.name;
                bottomSubGroupCode.push(xname);
                bottomCenter.push(bCenter ? objectUtility.toFixed(bCenter, 2) : bCenter);
                bottomLowerLimit.push(lowerLimitBottomValue);
                bottomUpperLimit.push(upperLimitBottomValue);
                let bottomColor = webtop.getGreenColor();
                if (chartData[1].lowerLimit > group.value || chartData[1].upperLimit < group.value) {
                    bottomColor = webtop.getRedColor();
                }
                const bValue = group.value;
                if (bValue || bValue === 0) {
                    if (!bottomMin && bottomMin !== 0) {
                        bottomMin = chartData[1].lowerLimit;
                    }
                    if (!bottomMax && bottomMax !== 0) {
                        bottomMax = chartData[1].upperLimit;
                    }
                    bottomMin = Math.min(bottomMin, bValue);
                    bottomMax = Math.max(bottomMax, bValue);
                }
                hasBottomData = true;
                yBottomAxis.push({ value: bValue ? objectUtility.toFixed(bValue, 2) : bValue, itemStyle: { normal: { color: bottomColor } } });
            });
            if (bottomMax - bCenter >= bCenter - bottomMin) {
                bottomMin = objectUtility.toFixed(2 * bCenter - bottomMax - 0.1, 2);
                bottomMax = objectUtility.toFixed(bottomMax + 0.1, 2);
            } else {
                bottomMax = objectUtility.toFixed(2 * bCenter - bottomMin + 0.1, 2);
                bottomMin = objectUtility.toFixed(bottomMin - 0.1, 2);
            }
        }

        let limitStyle = {
            color: webtop.getRedColor(),
            lineStyle: { type: 'dashed', width: 1 },
        };

        let topOption = {
            animation: animation,
            tooltip: {
                trigger: 'axis',
                show: tooltip !== undefined ? tooltip : true,
            },
            grid: {
                top: 10,
                left: 5,
                right: 5,
                bottom: 10,
                containLabel: true,
            },
            xAxis: {
                type: 'category',
                show: false,
                data: topSubGroupCode,
            },
            yAxis: {
                type: 'value',
                min: hasTopData ? topMin : -1,
                max: hasTopData ? topMax : 1,
            },
            series: [
                {
                    name: lang.centreLine,
                    type: 'line',
                    symbol: 'none',
                    symbolSize: 0,
                    data: topCenter,
                    itemStyle: { normal: { color: webtop.getGreyishColor(), lineStyle: { width: 1 } } },
                },
                {
                    name: lang.upperControlLimit,
                    type: 'line',
                    symbol: 'none',
                    symbolSize: 0,
                    data: topUpperLimit,
                    itemStyle: { normal: limitStyle },
                },
                {
                    name: lang.lowerControlLimit,
                    type: 'line',
                    symbol: 'none',
                    symbolSize: 0,
                    data: topLowerLimit,
                    itemStyle: { normal: limitStyle },
                },
                {
                    name: topTitle,
                    type: 'line',
                    symbol: 'circle',
                    symbolSize: 6,
                    showAllSymbol: true,
                    data: yTopAxis,
                    itemStyle: { normal: { color: webtop.getGrayColor(), lineStyle: { width: 1 } } },
                },
            ],
        };

        let BottomOption = {
            animation: animation,
            tooltip: {
                trigger: 'axis',
                show: tooltip !== undefined ? tooltip : true,
            },
            grid: {
                top: 10,
                left: 5,
                right: 5,
                bottom: 10,
                containLabel: true,
            },
            xAxis: {
                type: 'category',
                show: false,
                data: bottomSubGroupCode,
            },
            yAxis: {
                type: 'value',
                min: hasBottomData ? bottomMin : -1,
                max: hasBottomData ? bottomMax : 1,
            },
            series: [
                {
                    name: lang.centreLine,
                    type: 'line',
                    symbol: 'none',
                    symbolSize: 0,
                    data: bottomCenter,
                    itemStyle: { normal: { color: webtop.getGreyishColor(), lineStyle: { width: 1 } } },
                },
                {
                    name: lang.upperControlLimit,
                    type: 'line',
                    symbol: 'none',
                    symbolSize: 0,
                    data: bottomUpperLimit,
                    itemStyle: { normal: limitStyle },
                },
                {
                    name: lang.lowerControlLimit,
                    type: 'line',
                    symbol: 'none',
                    symbolSize: 0,
                    data: bottomLowerLimit,
                    itemStyle: { normal: limitStyle },
                },
                {
                    name: bottomTitle,
                    type: 'line',
                    symbol: 'circle',
                    symbolSize: 6,
                    showAllSymbol: true,
                    data: yBottomAxis,
                    itemStyle: { normal: { color: webtop.getGrayColor(), lineStyle: { width: 1 } } },
                },
            ],
        };
        topChart.setOption(topOption);
        bottomChart.setOption(BottomOption);
        if (tooltip !== undefined) {
            return;
        }
        if (onDbClick) {
            topChart.on('click', function (value) {
                let arrayIndex = value.dataIndex;
                topSubGroups.forEach((group, index) => {
                    if (arrayIndex == index) {
                        let obj = {
                            visible: true,
                            subGroup: group,
                        };
                        onDbClick(obj);
                    }
                });
            });
            bottomChart.on('click', function (value) {
                let arrayIndex = value.dataIndex;
                bottomSubGroups.forEach((group, index) => {
                    if (arrayIndex == index) {
                        let obj = {
                            visible: true,
                            subGroup: group,
                        };
                        onDbClick(obj);
                    }
                });
            });
        }
    }
}

export default reduxUtility.connectComponent({
    component: ControlChart,
    stateProps: ['lang'],
    actionProps: [],
});
