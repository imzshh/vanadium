/**
 * Created by jianglei on 2016/4/14.
 */
import React, { Component, ProTypes } from 'react';
import * as chartUtility from '../utilities/chartUtility';
import * as objectUtility from '../utilities/objectUtility';
import * as reduxUtility from '../utilities/reduxUtility';
import * as rendererUtility from '../utilities/rendererUtility';
import * as webtop from '../utilities/webtopUtility';
import DateTime from '../utilities/DateTime';
import { Spin, message } from 'antd';
class QualificationRateReportChart extends Component {
    render() {
        const { chartData, lang, style, isSpin } = this.props;
        // if(!chartData && isSpin){
        //     return (
        //         <div className='v-init-loading'>
        //             {lang.pleaseWaitLoadingData} <Spin />
        //         </div>
        //     )
        // }
        let divHeight = {
            height: 'calc(100vh - 260px)',
            minHeight: 300,
        };
        if (style) {
            divHeight = Object.assign({}, divHeight, style);
        }
        return <div ref="container" style={divHeight} onClick={this.handleViewChartDataClick.bind(this)}></div>;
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

    componentDidUpdate(nextProps, nextState) {
        const { chartData, chartSet } = this.props;
        const { showType } = chartSet || {};
        const nextChartSet = nextProps.chartSet || {};
        const isUpdateChart = nextProps.chartData != chartData || nextChartSet.showType != showType;
        if (isUpdateChart) {
            this.setChart();
        }
        this.myChart && this.myChart.resize();
    }

    handleViewChartDataClick(e) {
        const { onClick } = this.props;
        if (onClick) {
            onClick(e);
        }
    }

    setChart() {
        const myChart = (this.myChart = rendererUtility.renderChart(this.refs.container, 'canvas'));
        const { chartData, animation, chartSet, lang } = this.props;
        const {
            showType = 'percentage',
            reportGroupType = 'cycle',
            isTrendSelected,
            isSpecSelected,
            isRejectSelected,
            isUndeterminedSelected,
            tooltip,
        } = chartSet || {};
        let series = [],
            xAxis = [],
            yAxisGreen = [],
            yAxisYellow = [],
            yAxisRed = [],
            yAxisFuchsia = [],
            yAxisGray = [],
            yMinValue = 0,
            yMaxValue = null,
            legend = [],
            isGreen = false,
            isGray = false,
            isRed = false,
            isFuchsia = false,
            isYellow = false,
            greenName = null,
            yellowName = null,
            redName = null,
            fuchsiaName = null;
        if (chartData) {
            function setRate(rate) {
                let greenData = 0,
                    yellowData = 0,
                    redData = 0,
                    fuchsiaData = 0,
                    grayData = 0,
                    total = 0;
                let { measuredCount, undeterminedCount, inTrendCount, inSpecCount, inRejectCount } = rate;

                if (isUndeterminedSelected) {
                    grayData = undeterminedCount;
                    legend.push('Undetermined');
                    isGray = true;
                }
                if (!isTrendSelected && !isRejectSelected) {
                    isGreen = true;
                    isRed = true;
                    greenName = '≤Spec';
                    redName = '>Spec';

                    greenData = inSpecCount;
                    legend.push(greenName);
                    redData = measuredCount - inSpecCount;
                    legend.push(redName);
                } else if (isTrendSelected && !isRejectSelected) {
                    isGreen = true;
                    isYellow = true;
                    isRed = true;
                    greenName = '≤Trend';
                    yellowName = 'Trend~Spec';
                    redName = '>Spec';
                    greenData = inTrendCount;
                    legend.push(greenName);
                    yellowData = inSpecCount - inTrendCount;
                    legend.push(yellowName);
                    redData = measuredCount - inSpecCount;
                    legend.push(redName);
                } else if (!isTrendSelected && isRejectSelected) {
                    isGreen = true;
                    isRed = true;
                    isFuchsia = true;
                    greenName = '≤Spec';
                    redName = 'Spec~Reject';
                    fuchsiaName = '>Reject';
                    greenData = inSpecCount;
                    legend.push(greenName);
                    redData = inRejectCount - inSpecCount;
                    legend.push(redName);
                    fuchsiaData = measuredCount - inRejectCount;
                    legend.push(fuchsiaName);
                } else if (isTrendSelected && isRejectSelected) {
                    isGreen = true;
                    isYellow = true;
                    isRed = true;
                    isFuchsia = true;
                    greenName = '≤Trend';
                    yellowName = 'Trend~Spec';
                    redName = 'Spec~Reject';
                    fuchsiaName = '>Reject';
                    greenData = inTrendCount;
                    legend.push(greenName);
                    yellowData = inSpecCount - inTrendCount;
                    legend.push(yellowName);
                    redData = inRejectCount - inSpecCount;
                    legend.push(redName);
                    fuchsiaData = measuredCount - inRejectCount;
                    legend.push(fuchsiaName);
                }
                if (showType == 'number') {
                    yAxisGreen.push(greenData);
                    yAxisYellow.push(yellowData);
                    yAxisRed.push(redData);
                    yAxisFuchsia.push(fuchsiaData);
                    yAxisGray.push(grayData);
                } else {
                    yMinValue = 0;
                    yMaxValue = 100;
                    total = greenData + yellowData + redData + fuchsiaData + grayData;
                    yAxisGreen.push({
                        value: objectUtility.toFixed((greenData * 100) / total, 2),
                    });
                    yAxisYellow.push({
                        value: objectUtility.toFixed((yellowData * 100) / total, 2),
                    });
                    yAxisRed.push({
                        value: objectUtility.toFixed((redData * 100) / total, 2),
                    });
                    yAxisFuchsia.push({
                        value: objectUtility.toFixed((fuchsiaData * 100) / total, 2),
                    });
                    yAxisGray.push({
                        value: objectUtility.toFixed((grayData * 100) / total, 2),
                    });
                }
            }

            if (reportGroupType === 'cycle') {
                chartData.forEach((rate) => {
                    setRate(rate);
                    const time = rate.beginTime ? DateTime.parse(rate.beginTime).toString() : '';
                    let xAxisLabel = rate.name + ' / ' + time;
                    xAxis.push(xAxisLabel);
                });
            } else if (reportGroupType === 'region') {
                chartData.forEach((rate) => {
                    setRate(rate);
                    let name = rate.name || lang.overall;
                    xAxis.push(name);
                });
            } else if (reportGroupType === 'period') {
                chartData.forEach((rate) => {
                    setRate(rate);
                    const beginTime = rate.beginTime ? DateTime.parse(rate.beginTime).toString() : '';
                    xAxis.push(beginTime);
                });
            }
            if (isGreen) {
                const greenObj = {
                    key: 1,
                    name: greenName,
                    type: 'bar',
                    stack: 'report',
                    data: yAxisGreen,
                    itemStyle: {
                        normal: {
                            color: webtop.getGreenColor(),
                        },
                    },
                };
                series.push(greenObj);
            }
            if (isYellow) {
                const yellowObj = {
                    key: 2,
                    name: yellowName,
                    type: 'bar',
                    stack: 'report',
                    data: yAxisYellow,
                    itemStyle: {
                        normal: {
                            color: webtop.getYellowColor(),
                        },
                    },
                };
                series.push(yellowObj);
            }
            if (isRed) {
                const redObj = {
                    key: 3,
                    name: redName,
                    type: 'bar',
                    stack: 'report',
                    data: yAxisRed,
                    itemStyle: {
                        normal: {
                            color: webtop.getRedColor(),
                        },
                    },
                };
                series.push(redObj);
            }
            if (isFuchsia) {
                const fuchsiaObj = {
                    key: 4,
                    name: fuchsiaName,
                    type: 'bar',
                    stack: 'report',
                    data: yAxisFuchsia,
                    itemStyle: {
                        normal: {
                            color: webtop.getFuchsiaColor(),
                        },
                    },
                };
                series.push(fuchsiaObj);
            }
            if (isUndeterminedSelected) {
                const grayObj = {
                    key: 5,
                    name: 'Undetermined',
                    type: 'bar',
                    stack: 'report',
                    data: yAxisGray,
                    itemStyle: {
                        normal: {
                            color: webtop.getGrayColor(),
                        },
                    },
                };
                series.push(grayObj);
            }
        }
        let isShowXLabel = true;
        if (reportGroupType == 'cycle') {
            isShowXLabel = false;
        }

        const option = {
            animation: animation,
            tooltip: {
                trigger: 'axis',
                show: tooltip === undefined ? true : tooltip,
                formatter: (params) => {
                    return chartUtility.formatTooltip(params, showType);
                },
            },
            legend: {
                data: legend,
                orient: 'horizontal',
                left: 'center',
                selectedMode: false,
            },
            grid: {
                left: '1%',
                right: '1%',
                bottom: '1%',
                containLabel: true,
            },
            xAxis: [
                {
                    type: 'category',
                    data: xAxis,
                    show: isShowXLabel,
                },
            ],
            yAxis: [
                {
                    type: 'value',
                    boundaryGap: ['5%', '5%'],
                    min: yMinValue,
                    max: xAxis.length ? yMaxValue : 100,
                    axisLabel: {
                        formatter: showType == 'number' ? null : '{value}%',
                    },
                },
            ],
            series: series,
        };
        myChart.setOption(option);
    }
}

export default reduxUtility.connectComponent({
    component: QualificationRateReportChart,
    stateProps: ['lang'],
    actionProps: [],
});
