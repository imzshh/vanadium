/**
 * Created by Administrator on 2016-7-20.
 */
import React, { Component, ProTypes } from 'react';
import * as chartUtility from '../utilities/chartUtility';
import * as objectUtility from '../utilities/objectUtility';
import * as webtop from '../utilities/webtopUtility';
import * as reduxUtility from '../utilities/reduxUtility';
import * as rendererUtility from '../utilities/rendererUtility';
import DateTime from '../utilities/DateTime';
import { Dropdown, Menu } from 'antd';
import { Link } from 'react-router';

class PointDetailsChart extends Component {
    render() {
        const { style, pointId, data, lang, url, statisticParams } = this.props;
        let cpLower = 1,
            cpUpper = 1.33,
            ppLower = 1,
            ppUpper = 1.33,
            ppkLower = 1,
            ppkUpper = 1.33,
            sixSigmaLower = 2,
            sixSigmaUpper = 3,
            cpkLower = 1,
            cpkUpper = 1.33;
        let pointName = '',
            specLower = '-',
            specUpper = '-',
            average = '-',
            cp = '-',
            cpk = '-',
            pp = '-',
            ppk = '-',
            sixSigma = '-',
            range = '-',
            percentageInSpec = '-';
        let ulChildren = [],
            ulChildrenValue = [],
            topHtml = '';
        if (data) {
            const { dimensions } = data;
            dimensions &&
                dimensions.forEach((dimension) => {
                    if (dimension.id == pointId) {
                        pointName = dimension.name;
                        const { tolerances, statistic } = dimension;
                        average = statistic.average != null ? objectUtility.toFixed(statistic.average, 2) : '-';
                        cp = statistic.cp != null ? objectUtility.toFixed(statistic.cp, 2) : '-';
                        cpk = statistic.cpk != null ? objectUtility.toFixed(statistic.cpk, 2) : '-';
                        pp = statistic.pp != null ? objectUtility.toFixed(statistic.pp, 2) : '-';
                        ppk = statistic.ppk != null ? objectUtility.toFixed(statistic.ppk, 2) : '-';
                        sixSigma = statistic.sixSigma != null ? objectUtility.toFixed(statistic.sixSigma, 2) : '-';
                        range = statistic.range != null ? objectUtility.toFixed(statistic.range, 2) : '-';
                        percentageInSpec = statistic.percentageInSpec != null ? objectUtility.toFixed(statistic.percentageInSpec, 2) : '-';
                        tolerances.forEach((tolerance) => {
                            if (tolerance.value == null) {
                                return;
                            }
                            if (tolerance.code == 'SpecLower') {
                                specLower = objectUtility.toFixed(tolerance.value, 2);
                            } else if (tolerance.code == 'SpecUpper') {
                                specUpper = objectUtility.toFixed(tolerance.value, 2);
                            } else if (tolerance.code == 'CpLower') {
                                cpLower = tolerance.value;
                            } else if (tolerance.code == 'CpUpper') {
                                cpUpper = tolerance.value;
                            } else if (tolerance.code == 'PpLower') {
                                ppLower = tolerance.value;
                            } else if (tolerance.code == 'PpUpper') {
                                ppUpper = tolerance.value;
                            } else if (tolerance.code == 'PpkLower') {
                                ppkLower = tolerance.value;
                            } else if (tolerance.code == 'PpkUpper') {
                                ppkUpper = tolerance.value;
                            } else if (tolerance.code == 'SixSigmaLower') {
                                sixSigmaLower = tolerance.value;
                            } else if (tolerance.code == 'SixSigmaUpper') {
                                sixSigmaUpper = tolerance.value;
                            } else if (tolerance.code == 'CpkLower') {
                                cpkLower = tolerance.value;
                            } else if (tolerance.code == 'CpkUpper') {
                                cpkUpper = tolerance.value;
                            }
                        });
                        topHtml = (
                            <ul className="v-pointchart-top-ul">
                                <li>{specLower}</li>
                                <li>AV:{average}</li>
                                <li>{specUpper}</li>
                            </ul>
                        );

                        if (statisticParams) {
                            statisticParams.forEach((param, index) => {
                                let name = param;
                                let itemBackgroundColor = '';
                                let itemValue = '';
                                if (param == 'CP') {
                                    itemBackgroundColor = this.getBackgroundColor(statistic.cp, cpLower, cpUpper, 'bigger');
                                    itemValue = cp;
                                } else if (param == 'CPK') {
                                    itemBackgroundColor = this.getBackgroundColor(statistic.cpk, cpkLower, cpkUpper, 'bigger');
                                    itemValue = cpk;
                                } else if (param == 'PP') {
                                    itemBackgroundColor = this.getBackgroundColor(statistic.pp, ppLower, ppUpper, 'bigger');
                                    itemValue = pp;
                                } else if (param == 'PPK') {
                                    itemBackgroundColor = this.getBackgroundColor(statistic.ppk, ppkLower, ppkUpper, 'bigger');
                                    itemValue = ppk;
                                } else if (param == 'sixSigma') {
                                    name = '6σ';
                                    itemBackgroundColor = this.getBackgroundColor(statistic.sixSigma, sixSigmaLower, sixSigmaUpper);
                                    itemValue = sixSigma;
                                } else if (param == 'RNG') {
                                    itemValue = range;
                                } else if (param == 'LST') {
                                    let lastBuildData = this.getLastBuild();
                                    if (lastBuildData) {
                                        itemBackgroundColor = lastBuildData.color;
                                        itemValue = lastBuildData.value != null ? objectUtility.toFixed(lastBuildData.value, 2) : '-';
                                    } else {
                                        itemValue = '-';
                                    }
                                } else if (param == 'ACC') {
                                    itemValue = percentageInSpec;
                                }
                                let liItem = (
                                    <li key={param}>
                                        <div className="v-li-children-content" style={{ backgroundColor: itemBackgroundColor }}>
                                            {name}
                                        </div>
                                    </li>
                                );
                                let liItemValue = (
                                    <li key={index}>
                                        <div className="v-li-children-content">{itemValue}</div>
                                    </li>
                                );
                                ulChildren.push(liItem);
                                ulChildrenValue.push(liItemValue);
                            });
                        }
                    }
                });
        }

        let menu = <Menu></Menu>;

        if (url && pointId) {
            let tendencyUrl = url + `/points/${pointId}/tendency`;
            let histogramUrl = url + `/points/${pointId}/histogram`;
            let controlChartUrl = url + `/points/${pointId}/controlChart`;
            menu = (
                <Menu>
                    <Menu.Item key="0">
                        <Link to={tendencyUrl}>{lang.tendencyChart}</Link>
                    </Menu.Item>
                    <Menu.Divider />
                    <Menu.Item key="1">
                        <Link to={histogramUrl}>{lang.histogramChart}</Link>
                    </Menu.Item>
                    <Menu.Divider />
                    <Menu.Item key="3">
                        <Link to={controlChartUrl}>{lang.controlChart}</Link>
                    </Menu.Item>
                </Menu>
            );
        }
        const chartStyle = {
            height: 118,
            width: 180,
        };
        const noDataStyle = {
            height: 118,
            width: 180,
            textAlign: 'center',
            paddingTop: '45px',
        };
        return (
            <div style={style}>
                {topHtml}
                <div ref="container" style={chartStyle}>
                    <div style={noDataStyle}>{lang.noData}</div>
                </div>
                <div className="v-pointchart-middle-div">
                    <Dropdown overlay={menu} trigger={['click']}>
                        <a>{pointName}</a>
                    </Dropdown>
                </div>
                <div className="v-pointchart-bottom-ul">
                    <ul>{ulChildren}</ul>
                    <ul>{ulChildrenValue}</ul>
                </div>
            </div>
        );
    }

    componentDidMount() {
        this.setChart();
    }

    componentDidUpdate(nextProps, nextState) {
        const { data, chartType, isShowNullValue, settings } = this.props;
        const isUpdateChart =
            data != nextProps.data || isShowNullValue != nextProps.isShowNullValue || settings != nextProps.settings || chartType != nextProps.chartType;
        if (isUpdateChart) {
            this.setChart();
        }
        this.myChart && this.myChart.resize();
    }

    setChart() {
        const { data, chartType, animation, pointId, isShowNullValue, settings, position, lang } = this.props;
        let series = [],
            xAxis = [],
            isShowChart = false;
        let hasChartData = false;
        if (data) {
            const { dimensions, cycles, metrics } = data;
            if (!cycles.length || !metrics.length) {
                return;
            }
            const cycleObj = this.getCycleData(cycles);
            const dimensionObj = this.getDimensionData(dimensions);
            let yAxis = [],
                utAxis = [],
                ltAxis = [],
                usAxis = [],
                lsAxis = [],
                urAxis = [],
                lrAxis = [];
            metrics.forEach((metric) => {
                let limitStyle = {
                    normal: {
                        color: webtop.getGreenColor(),
                    },
                };
                const cCycle = cycleObj['cycle_' + metric.cycleId];
                const currentDimension = dimensionObj['dimension_' + metric.dimensionId];
                if (cCycle) {
                    if (metric.flag == 0 || metric.flag == 2) {
                        if (isShowNullValue && currentDimension) {
                            limitStyle.normal.color = webtop.getGreenColor();
                            yAxis.push({ value: '', itemStyle: limitStyle });
                            utAxis.push(currentDimension.ut);
                            ltAxis.push(currentDimension.lt);
                            usAxis.push(currentDimension.us);
                            lsAxis.push(currentDimension.ls);
                            urAxis.push(currentDimension.ur);
                            lrAxis.push(currentDimension.lr);
                            xAxis.push(cCycle.code + ' / ' + cCycle.startedAt);
                        }
                        return;
                    }
                    if (currentDimension) {
                        limitStyle.normal.color = chartUtility.getMeasuredValueDisplayColor(currentDimension.tolerance, metric.deviation);
                        if (metric.flag == 4 || metric.flag == 8) {
                            limitStyle.normal.color = webtop.getGrayColor();
                        }
                        isShowChart = true;
                        yAxis.push({ value: metric.deviation, itemStyle: limitStyle });
                        utAxis.push(currentDimension.ut);
                        ltAxis.push(currentDimension.lt);
                        usAxis.push(currentDimension.us);
                        lsAxis.push(currentDimension.ls);
                        urAxis.push(currentDimension.ur);
                        lrAxis.push(currentDimension.lr);
                        xAxis.push(cCycle.code + ' / ' + cCycle.startedAt);
                    }
                }
            });
            let obj = {
                name: lang.deviation,
                type: 'bar',
                data: yAxis,
            };
            if (chartType == 'line') {
                obj.type = 'line';
                obj.symbol = 'circle';
                obj.symbolSize = 2;
                obj.lineStyle = { normal: { color: webtop.getGrayColor(), width: 1 } };
                obj.showAllSymbol = true;
            }
            series.push(obj);
            series.push({
                name: 'ut',
                symbol: 'none',
                symbolSize: 0,
                type: 'line',
                data: utAxis,
                itemStyle: { normal: { color: webtop.getGreenColor(), lineStyle: { width: 1 } } },
            });
            series.push({
                name: 'lt',
                symbol: 'none',
                symbolSize: 0,
                type: 'line',
                data: ltAxis,
                itemStyle: { normal: { color: webtop.getGreenColor(), lineStyle: { width: 1 } } },
            });
            series.push({
                name: 'us',
                symbol: 'none',
                symbolSize: 0,
                type: 'line',
                data: usAxis,
                itemStyle: { normal: { color: webtop.getYellowColor(), lineStyle: { width: 1 } } },
            });
            series.push({
                name: 'ls',
                symbol: 'none',
                symbolSize: 0,
                type: 'line',
                data: lsAxis,
                itemStyle: { normal: { color: webtop.getYellowColor(), lineStyle: { width: 1 } } },
            });
            series.push({
                name: 'ur',
                symbol: 'none',
                symbolSize: 0,
                type: 'line',
                data: urAxis,
                itemStyle: { normal: { color: webtop.getRedColor(), lineStyle: { width: 1 } } },
            });
            series.push({
                name: 'lr',
                symbol: 'none',
                symbolSize: 0,
                type: 'line',
                data: lrAxis,
                itemStyle: { normal: { color: webtop.getRedColor(), lineStyle: { width: 1 } } },
            });
            hasChartData = yAxis.length;
        }

        const option = {
            animation: animation,
            tooltip: {
                trigger: 'axis',
                position: position,
            },
            grid: {
                top: '10%',
                left: '0',
                right: '8%',
                bottom: '0',
                containLabel: true,
            },
            xAxis: {
                type: 'category',
                show: false,
                axisLabel: {
                    margin: 0,
                },
                data: xAxis,
            },
            yAxis: {
                type: 'value',
                min: hasChartData ? null : -1,
                max: hasChartData ? null : 1,
            },
            series: series,
        };
        if (isShowChart) {
            const myChart = (this.myChart = rendererUtility.renderChart(this.refs.container));
            myChart.setOption(option);
            window.dataLoadOverFlag = true;
        }
    }

    getLastBuild() {
        let dimensionObj = null;
        const { data } = this.props;
        if (data) {
            const { dimensions, metrics } = data;
            if (!metrics.length) {
                return null;
            }
            const dimensionData = this.getDimensionData(dimensions);
            metrics.forEach((metric) => {
                let colorStyle = webtop.getGreenColor();
                const currentDimension = dimensionData['dimension_' + metric.dimensionId];
                if (metric.flag == 0 || metric.flag == 2) {
                    return;
                }
                if (currentDimension) {
                    colorStyle = chartUtility.getMeasuredValueDisplayColor(currentDimension.tolerance, metric.deviation);
                    if (metric.flag == 4 || metric.flag == 8) {
                        colorStyle = webtop.getGrayColor();
                    }
                    dimensionObj = { value: metric.deviation, color: colorStyle };
                }
            });
        }
        return dimensionObj;
    }

    getBackgroundColor(value, lower, upper, tendency) {
        let backgroundColor = '';
        if (lower == null || upper == null) {
            return backgroundColor;
        }
        if (value <= lower) {
            if (tendency == 'bigger') {
                backgroundColor = webtop.getRedColor();
            } else {
                backgroundColor = webtop.getGreenColor();
            }
        } else if (value > lower && value < upper) {
            backgroundColor = webtop.getYellowColor();
        } else if (value >= upper) {
            if (tendency == 'bigger') {
                backgroundColor = webtop.getGreenColor();
            } else {
                backgroundColor = webtop.getRedColor();
            }
        }
        return backgroundColor;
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
        const { pointId } = this.props;
        const dimensionObj = {};
        dimensions &&
            dimensions.forEach((dimension) => {
                if (dimension.id == pointId) {
                    const { tolerances } = dimension;
                    const toleranceJson = {};
                    let ur = '',
                        lr = '',
                        ut = '',
                        lt = '',
                        us = '',
                        ls = '';
                    tolerances.forEach((tolerance) => {
                        toleranceJson[tolerance.code] = tolerance.value;
                        if (tolerance.code == 'Nominal') {
                            return null;
                        }
                        if (tolerance.code == 'TrendUpper') {
                            ut = tolerance.value;
                        } else if (tolerance.code == 'TrendLower') {
                            lt = tolerance.value;
                        } else if (tolerance.code == 'SpecUpper') {
                            us = tolerance.value;
                        } else if (tolerance.code == 'SpecLower') {
                            ls = tolerance.value;
                        } else if (tolerance.code == 'RejectUpper') {
                            ur = tolerance.value;
                        } else if (tolerance.code == 'RejectLower') {
                            lr = tolerance.value;
                        }
                    });
                    dimensionObj['dimension_' + dimension.id] = {
                        dimensionName: dimension.code,
                        tolerance: toleranceJson,
                        ut,
                        lt,
                        us,
                        ls,
                        ur,
                        lr,
                    };
                }
            });
        return dimensionObj;
    }
}

export default reduxUtility.connectComponent({
    component: PointDetailsChart,
    stateProps: ['lang'],
    actionProps: [],
});
