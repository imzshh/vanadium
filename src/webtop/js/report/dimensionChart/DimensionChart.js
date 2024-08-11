/**
 * Created by benyue.liu on 2017/5/19.
 */
import React, { Component } from 'react';
import { Link } from 'react-router';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as chartUtility from '../../utilities/chartUtility';
import * as objectUtility from '../../utilities/objectUtility';
import * as webtopUtility from '../../utilities/webtopUtility';
import * as rendererUtility from '../../utilities/rendererUtility';
import * as metricSetApi from '../../apis/metricSetApi';
import DefaultContentPromptControl from '../DefaultContentPromptControl';
import LoadingControl from '../LoadingControl';

class DimensionChart extends Component {
    constructor(props) {
        super(props);
        this.state = {
            isLoading: false,
        };
    }

    render() {
        const { params, chartConfig, componentState, lang, dataSource, selected, dimension } = this.props;

        if (componentState == 'archived') {
            return null;
        }

        const { isLoading } = this.state;
        const { dimensionId, timeFrom, timeTo, limit, codes } = params || {};
        const { borderColor, borderWidth, borderType } = chartConfig || {};
        const borderStyle = {
            border: `${borderWidth}px ${borderType} ${borderColor}`,
        };
        const { dimensions } = dataSource || {};
        let dimensionName = '';
        let meanValue = '-';
        let specLowerValue = '-';
        let specUpperValue = '-';
        let partId = '';
        let titleStyle = null;
        if (dimensions) {
            const { statistic, code, name, modelId, tolerances, formula } = dimensions[0] || {};
            if (formula) {
                borderStyle.backgroundColor = '#e0e0e0';
                titleStyle = {
                    backgroundColor: '#80ffff',
                };
            }
            partId = modelId;
            const { average } = statistic || {};
            dimensionName = code || name;
            meanValue = average ? objectUtility.toFixed(average, 2) : '-';
            tolerances &&
                tolerances.forEach((tolerance) => {
                    if (tolerance.code == 'SpecLower' && tolerance.value != null) {
                        specLowerValue = tolerance.value;
                    }
                    if (tolerance.code == 'SpecUpper' && tolerance.value != null) {
                        specUpperValue = tolerance.value;
                    }
                });
        }
        if (!dimensionName && dimensionId && dimension) {
            const { code, name, modelId } = dimension['dimension_' + dimensionId] || {};
            partId = modelId;
            dimensionName = code || name;
        }
        const chartClassName = isLoading || !dataSource ? 'v-hide-div' : 'v-report-chart';
        let subTitle = '';
        if (!((timeFrom && timeTo) || limit || codes)) {
            subTitle = lang.noSelectedSamples;
        }
        if (!dimensionId) {
            subTitle = lang.noPointSelect;
        }
        let controlClassName = 'v-dimension-control';
        if (selected && (!componentState || componentState == 'edit')) {
            controlClassName = 'v-dimension-control v-cursor-move';
        }
        const statisticOptions = this.parseStatisticParams();
        let dimensionNameHtml = dimensionName;
        if (componentState == 'view' || componentState == 'export') {
            dimensionNameHtml = dimensionName && <span className="v-dimension-control-title">{dimensionName}</span>;
        }
        return (
            <ul className={controlClassName} style={borderStyle}>
                <li style={titleStyle}>{dimensionNameHtml}</li>
                <li>
                    <ul className="v-dimension-control-header">
                        <li>{specLowerValue}</li>
                        <li>AV:{meanValue}</li>
                        <li>{specUpperValue}</li>
                    </ul>
                </li>
                {componentState == 'export' ? (
                    <li>
                        <div ref="dimensionChart" className="v-report-chart" />
                    </li>
                ) : (
                    <li>
                        <LoadingControl title=" " isLoading={isLoading} />
                        <DefaultContentPromptControl isShow={!dataSource && !isLoading} title={lang.dimensionChartNav} subTitle={subTitle} />
                        <div ref="dimensionChart" className={chartClassName} />
                    </li>
                )}
                <li>
                    <ul className="v-dimension-control-footer clearfix">
                        <li style={{ backgroundColor: statisticOptions[0].color }}>{statisticOptions[0].name}</li>
                        <li style={{ backgroundColor: statisticOptions[1].color }}>{statisticOptions[1].name}</li>
                        <li style={{ backgroundColor: statisticOptions[2].color }}>{statisticOptions[2].name}</li>
                        <li style={{ backgroundColor: statisticOptions[3].color }}>{statisticOptions[3].name}</li>
                    </ul>
                </li>
                <li>
                    <ul className="v-dimension-control-footer clearfix">
                        <li>{statisticOptions[0].value}</li>
                        <li>{statisticOptions[1].value}</li>
                        <li>{statisticOptions[2].value}</li>
                        <li>{statisticOptions[3].value}</li>
                    </ul>
                </li>
            </ul>
        );
    }

    componentDidMount() {
        this.isMountedFlag = true;
        const { onLoaded, componentState, dataStatus, dataSource, chartConfig } = this.props;

        const { DataSourceName } = chartConfig || {};

        this.setLoadDataTimeout();

        if (dataStatus != null && dataStatus != 100) {
            const { dimensions } = dataSource || {};
            if (!dimensions || !dimensions[0]) {
                this.getDimensionData();
            }
            if (componentState != 'archived') {
                this.setDimensionChart();
            }
            if (componentState == 'archived' || componentState == 'export') {
                this.removeLoadDataTimeout();
                onLoaded && onLoaded();
            }
            return;
        }
        if (!DataSourceName) {
            this.getDimensionData();
            this.listMetricsRequest();
        }
    }

    shouldComponentUpdate(nextProps) {
        if (nextProps.isMoving && nextProps.isMoving == this.props.isMoving) {
            return false;
        }
        return true;
    }

    componentWillReceiveProps(nextProps, nextState) {
        const { dataStatus, componentState } = nextProps;
        if (componentState != 'archived' && dataStatus != this.props.dataStatus) {
            this.setState({
                isLoading: dataStatus == 100,
            });
        }
    }

    componentDidUpdate(nextProps, nextState) {
        const { onLoaded, componentState, params, dataSource, dataStatus, chartConfig, isMoving } = this.props;
        const { DataSourceName } = chartConfig || {};
        const nextConfig = nextProps.chartConfig || {};
        let isUpdateData = !objectUtility.isEqualObj(params, nextProps.params) || DataSourceName != nextConfig.DataSourceName;
        if (!DataSourceName && isUpdateData) {
            this.listMetricsRequest();
        }
        if (componentState != 'archived') {
            let isUpdateChart =
                dataSource != nextProps.dataSource || isMoving != nextProps.isMoving || !objectUtility.isEqualObj(chartConfig, nextProps.chartConfig);

            if (isUpdateChart) {
                this.setDimensionChart();
            }
        }

        if (componentState == 'export' || componentState == 'archived') {
            if (dataStatus != nextProps.dataStatus && dataStatus != 100) {
                if (this.isRenderedComponent) {
                    return;
                }
                this.removeLoadDataTimeout();
                onLoaded && onLoaded();
            }
        }
    }

    componentWillUnmount() {
        this.isMountedFlag = false;
    }

    setLoadDataTimeout() {
        const { onLoaded, componentState } = this.props;
        if (componentState == 'export' || componentState == 'archived') {
            const timeout = rendererUtility.getRenderComponentTimeout();
            this.removeLoadDataTimeout();
            this.isRenderedComponent = false;
            this.loadDataTimeout = setTimeout(() => {
                this.isRenderedComponent = true;
                onLoaded && onLoaded();
            }, timeout);
        }
    }

    removeLoadDataTimeout() {
        this.loadDataTimeout && clearTimeout(this.loadDataTimeout);
    }

    parseStatisticParams() {
        let statisticOptions = [
            {
                name: 'CP',
                value: '-',
            },
            {
                name: '6σ',
                value: '-',
            },
            {
                name: 'LST',
                value: '-',
            },
            {
                name: 'ACC',
                value: '-',
            },
        ];
        const { params, dataSource } = this.props;
        const { statisticParams } = params || {};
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
        const { dimensions } = dataSource || {};
        let cpValue = '-';
        let cpkValue = '-';
        let ppValue = '-';
        let ppkValue = '-';
        let sixSigmaValue = '-';
        let rangeValue = '-';
        let percentageInSpecValue = '-';
        let specLowerValue = '-';
        let specUpperValue = '-';
        if (dimensions && dimensions[0]) {
            const { statistic, tolerances } = dimensions[0] || {};
            const { value, color } = this.getLastDimension(dimensions[0]) || {};
            let lastValue = value != null ? objectUtility.toFixed(value, 2) : '-';
            cpValue = statistic.cp != null ? objectUtility.toFixed(statistic.cp, 2) : '-';
            cpkValue = statistic.cpk != null ? objectUtility.toFixed(statistic.cpk, 2) : '-';
            ppValue = statistic.pp != null ? objectUtility.toFixed(statistic.pp, 2) : '-';
            ppkValue = statistic.ppk != null ? objectUtility.toFixed(statistic.ppk, 2) : '-';
            sixSigmaValue = statistic.sixSigma != null ? objectUtility.toFixed(statistic.sixSigma, 2) : '-';
            rangeValue = statistic.range != null ? objectUtility.toFixed(statistic.range, 2) : '-';
            percentageInSpecValue = statistic.percentageInSpec != null ? objectUtility.toFixed(statistic.percentageInSpec, 2) : '-';
            tolerances &&
                tolerances.forEach((tolerance) => {
                    if (tolerance.value == null) {
                        return;
                    }
                    if (tolerance.code == 'SpecLower') {
                        specLowerValue = tolerance.value;
                    } else if (tolerance.code == 'SpecUpper') {
                        specUpperValue = tolerance.value;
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
            statisticOptions = [
                {
                    name: 'CP',
                    value: cpValue,
                    color: this.getBackgroundColor(statistic.cp, cpLower, cpUpper, 'bigger'),
                },
                {
                    name: '6σ',
                    value: sixSigmaValue,
                    color: this.getBackgroundColor(statistic.sixSigma, sixSigmaLower, sixSigmaUpper),
                },
                {
                    name: 'LST',
                    value: lastValue,
                    color: color,
                },
                {
                    name: 'ACC',
                    value: percentageInSpecValue,
                },
            ];
            if (statisticParams) {
                statisticParams.forEach((item, index) => {
                    statisticOptions[index].name = item == 'sixSigma' ? '6σ' : item;
                    if (item == 'CP') {
                        statisticOptions[index].value = cpValue;
                        statisticOptions[index].color = this.getBackgroundColor(statistic.cp, cpLower, cpUpper, 'bigger');
                    } else if (item == 'CPK') {
                        statisticOptions[index].value = cpkValue;
                        statisticOptions[index].color = this.getBackgroundColor(statistic.cpk, cpkLower, cpkUpper, 'bigger');
                    } else if (item == 'PP') {
                        statisticOptions[index].value = ppValue;
                        statisticOptions[index].color = this.getBackgroundColor(statistic.pp, ppLower, ppUpper, 'bigger');
                    } else if (item == 'PPK') {
                        statisticOptions[index].value = ppkValue;
                        statisticOptions[index].color = this.getBackgroundColor(statistic.ppk, ppkLower, ppkUpper, 'bigger');
                    } else if (item == 'sixSigma') {
                        statisticOptions[index].value = sixSigmaValue;
                        statisticOptions[index].color = this.getBackgroundColor(statistic.sixSigma, sixSigmaLower, sixSigmaUpper);
                    } else if (item == 'RNG') {
                        statisticOptions[index].value = rangeValue;
                    } else if (item == 'LST') {
                        statisticOptions[index].value = lastValue;
                        statisticOptions[index].color = color;
                    } else if (item == 'ACC') {
                        statisticOptions[index].value = percentageInSpecValue;
                    }
                });
            }
        }
        return statisticOptions;
    }

    getLastDimension(dimension) {
        let dimensionObj = null;
        if (dimension) {
            const { tolerances, metrics } = dimension;
            const toleranceJson = {};
            tolerances &&
                tolerances.forEach((tolerance) => {
                    toleranceJson[tolerance.code] = tolerance.value;
                });
            metrics &&
                metrics.forEach((metric) => {
                    if (metric.flag == 0 || metric.flag == 2) {
                        return;
                    }
                    let backgroundColor = webtopUtility.getGreenColor();
                    backgroundColor = chartUtility.getMeasuredValueDisplayColor(toleranceJson, metric.deviation);
                    if (metric.flag == 4 || metric.flag == 8) {
                        backgroundColor = webtopUtility.getGrayColor();
                    }
                    dimensionObj = { value: metric.deviation, color: backgroundColor };
                });
        }
        return dimensionObj;
    }

    getBackgroundColor(value, lower, upper, tendency) {
        let backgroundColor;
        if (lower == null || upper == null) {
            return backgroundColor;
        }
        if (value <= lower) {
            if (tendency == 'bigger') {
                backgroundColor = webtopUtility.getRedColor();
            } else {
                backgroundColor = webtopUtility.getGreenColor();
            }
        } else if (value > lower && value < upper) {
            backgroundColor = webtopUtility.getYellowColor();
        } else if (value >= upper) {
            if (tendency == 'bigger') {
                backgroundColor = webtopUtility.getGreenColor();
            } else {
                backgroundColor = webtopUtility.getRedColor();
            }
        }
        return backgroundColor;
    }

    setDimensionChart() {
        const { lang, params, dataSource, chartConfig, isMoving } = this.props;
        const chartSet = Object.assign({}, params, chartConfig, { lang, noTitle: true, isShowTooltip: !isMoving });
        const option = chartUtility.setDimensionChart(dataSource, chartSet);
        this.myChart && rendererUtility.disposeChart(this.myChart);
        this.myChart = rendererUtility.renderChart(this.refs.dimensionChart);
        this.myChart.setOption(option);
    }

    getDimensionData() {
        const { detailsDimensionRequest, dimension, params } = this.props;
        const { dimensionId } = params || {};
        if ((!dimension || !dimension['dimension_']) && dimensionId) {
            detailsDimensionRequest(dimensionId);
        }
    }

    listMetricsRequest() {
        const { onDataRequest, setError } = this.props;
        const options = this.setRequestArgs();
        if (!options) {
            onDataRequest && onDataRequest(null, 600);
            return null;
        }
        onDataRequest && onDataRequest(null, 100);
        metricSetApi
            .getDimensionMetricSet(options)
            .then(({ request, body }) => {
                if (this.isMountedFlag) {
                    onDataRequest && onDataRequest(body.metricSet, 200);
                }
            })
            .catch((err) => {
                if (this.isMountedFlag) {
                    onDataRequest && onDataRequest(null, 400);
                    setError(err);
                }
            });
    }

    setRequestArgs() {
        const { dimensionId, timeFrom, timeTo, codes, limit } = this.props.params || {};
        let options = null;
        if (dimensionId && ((timeFrom && timeTo) || limit || codes)) {
            options = {
                timeFrom: timeFrom,
                timeTo: timeTo,
                codes: codes,
                limit: limit,
                dimensionIds: [parseInt(dimensionId, 10)],
                includeDimensionStatistic: true,
            };
        }
        return options;
    }
}
export default reduxUtility.connectComponent({
    component: DimensionChart,
    stateProps: ['lang', 'appState', 'dimension'],
    actionProps: ['setError', 'detailsDimensionRequest'],
});
