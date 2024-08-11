/**
 * Created by benyue.liu on 2017/5/19.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as rendererUtility from '../../utilities/rendererUtility';
import * as chartUtility from '../../utilities/chartUtility';
import * as objectUtility from '../../utilities/objectUtility';
import * as dimensionRangeStatisticsApi from '../../apis/dimensionRangeStatisticsApi';
import DefaultContentPromptControl from '../DefaultContentPromptControl';
import LoadingControl from '../LoadingControl';

class SixSigmaChartControl extends Component {
    constructor(props) {
        super(props);
        this.state = {
            isLoading: false,
        };
    }

    render() {
        const { params, chartConfig, componentState, dataSource, lang } = this.props;

        if (componentState == 'archived') {
            return null;
        }

        const { isLoading } = this.state;
        const { chartData } = dataSource || {};
        const { partId, timeFrom, timeTo } = params || {};
        const chartClassName = isLoading || !chartData ? 'v-hide-div' : 'v-report-chart';

        let subTitle = '';
        if (!(timeFrom && timeTo)) {
            subTitle = lang.noTimeIntervalIsSet;
        }
        if (!partId) {
            subTitle = lang.noSelectedPart;
        }

        const { borderWidth, borderColor, borderType } = chartConfig || {};
        let borderStyle = null;
        if (borderWidth && borderColor) {
            borderStyle = {
                border: `${borderWidth}px ${borderType} ${borderColor}`,
            };
        }

        if (componentState == 'export') {
            return <div ref="sixSigmaChart" className="v-report-chart v-background-color-white" style={borderStyle} />;
        }

        return (
            <div className="v-report-chart v-background-color-white" style={borderStyle}>
                <LoadingControl isLoading={isLoading} />
                <DefaultContentPromptControl isShow={!chartData && !isLoading} title={lang.sixSigmaReport} subTitle={subTitle} />
                <div ref="sixSigmaChart" className={chartClassName} />
            </div>
        );
    }

    componentDidMount() {
        this.isMountedFlag = true;
        const { onLoaded, componentState, dataStatus } = this.props;

        if (dataStatus != null && dataStatus != 100) {
            if (componentState != 'archived') {
                this.setSixSigmaChart();
            }

            if (componentState == 'archived' || componentState == 'export') {
                onLoaded && onLoaded();
            }
            return;
        }
        this.requestSixSigmaReport();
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
        const { onLoaded, componentState, params, chartConfig, isMoving, dataSource, dataStatus } = this.props;
        let { periodType } = params || {};
        if (periodType) {
            periodType = parseInt(periodType, 10);
        }
        const { chartData, subChartData } = dataSource || {};
        const nextDataSource = nextProps.dataSource || {};
        const isUpdateData = !objectUtility.isEqualObj(params, nextProps.params);
        if (isUpdateData) {
            this.requestSixSigmaReport();
        }

        if (componentState != 'archived') {
            const isUpdateChart =
                chartData != nextDataSource.chartData || isMoving != nextProps.isMoving || !objectUtility.isEqualObj(chartConfig, nextProps.chartConfig);
            const isUpdateSubChart =
                subChartData != nextDataSource.subChartData || isMoving != nextProps.isMoving || !objectUtility.isEqualObj(chartConfig, nextProps.chartConfig);

            if (periodType == 16) {
                isUpdateChart && this.setSixSigmaChart();
            } else {
                isUpdateSubChart && this.setSixSigmaChart();
            }
        }

        if (componentState == 'export' || componentState == 'archived') {
            if (dataStatus != nextProps.dataStatus && dataStatus != 100) {
                onLoaded && onLoaded();
            }
        }
    }

    componentWillUnmount() {
        this.isMountedFlag = false;
    }

    setSixSigmaChart() {
        const { lang, params, chartConfig, isMoving, dataSource } = this.props;
        const { chartData, subChartData } = dataSource || {};
        const chartSet = Object.assign({}, params, chartConfig, { lang, reportStatType: '6σ', isShowTooltip: !isMoving });
        const option = chartUtility.setRangeStatisticsChart(chartData, subChartData, chartSet);
        this.myChart && rendererUtility.disposeChart(this.myChart);
        this.myChart = rendererUtility.renderChart(this.refs.sixSigmaChart);
        this.myChart.setOption(option);
    }

    requestSixSigmaReport() {
        const { onDataRequest, setError } = this.props;
        let { periodType } = this.props.params || {};
        if (periodType) {
            periodType = parseInt(periodType, 10);
        }
        const options = this.setRequestArgs();
        if (!options || !options.timeFrom || !options.timeTo) {
            onDataRequest && onDataRequest(null, 600);
            return;
        }
        let chartData = null;
        onDataRequest && onDataRequest(null, 100);
        dimensionRangeStatisticsApi
            .listDimensionRangeStatistics(options)
            .then(({ request, body }) => {
                if (this.isMountedFlag) {
                    if (periodType == 16) {
                        const updateState = {
                            chartData: body.rangeStatistics,
                            subChartData: null,
                        };
                        onDataRequest && onDataRequest(updateState, 200);
                    } else {
                        chartData = body.rangeStatistics;
                    }
                }
            })
            .then(() => {
                if (periodType != 16) {
                    this.requestSubSixSigmaReport(chartData);
                }
            })
            .catch((err) => {
                if (this.isMountedFlag) {
                    onDataRequest && onDataRequest(null, 400);
                    setError(err);
                }
            });
    }

    requestSubSixSigmaReport(chartData) {
        const { onDataRequest, setError } = this.props;
        const options = this.setRequestArgs('sub');
        if (!options) {
            onDataRequest && onDataRequest(null, 600);
            return null;
        }
        dimensionRangeStatisticsApi
            .listDimensionRangeStatistics(options)
            .then(({ request, body }) => {
                if (this.isMountedFlag) {
                    const updateState = {
                        chartData: chartData,
                        subChartData: body.rangeStatistics,
                    };
                    onDataRequest && onDataRequest(updateState, 200);
                }
            })
            .catch((err) => {
                if (this.isMountedFlag) {
                    onDataRequest && onDataRequest(null, 400);
                    setError(err);
                }
            });
    }

    setRequestArgs(level) {
        let { partId, regionId, timeFrom, timeTo, subTimeFrom, subTimeTo, periodType, reportDurationType, spec, reject } = chartUtility.getDateValues(
            this.props.params || {},
        );
        let options = null;
        if (periodType) {
            periodType = parseInt(periodType, 10);
        }
        if (reportDurationType) {
            reportDurationType = parseInt(reportDurationType, 10);
        }
        if (partId && timeFrom && timeTo) {
            const ranges = [
                {
                    name: spec + `>6σ`,
                    lower: null,
                    includeLower: false,
                    upper: spec,
                    includeUpper: false,
                },
                {
                    name: reject + `>6σ≥` + spec,
                    lower: spec || 0,
                    includeLower: true,
                    upper: reject || 0,
                    includeUpper: false,
                },
                {
                    name: `6σ≥` + reject,
                    lower: reject || 0,
                    includeLower: true,
                    upper: null,
                    includeUpper: false,
                },
            ];
            const period = periodType == 16 ? reportDurationType : periodType;
            options = {
                timeFrom: timeFrom,
                timeTo: timeTo,
                modelId: partId,
                regionId,
                periodType: period,
                functionName: 'SixSigma',
                dimensionCategories: [],
                includeTimeTo: true,
                ranges: ranges,
            };
            if (level == 'sub') {
                options.periodType = periodType == 2 ? 1 : 2;
                options.timeFrom = subTimeFrom;
                options.timeTo = subTimeTo;
            }
        }
        return options;
    }
}
export default reduxUtility.connectComponent({
    component: SixSigmaChartControl,
    stateProps: ['lang'],
    actionProps: ['setError'],
});
