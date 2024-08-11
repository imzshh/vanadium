/**
 * Created by benyue.liu on 2017/5/19.
 */
import React, { Component } from 'react';
import reactDOM from 'react-dom';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as rendererUtility from '../../utilities/rendererUtility';
import * as chartUtility from '../../utilities/chartUtility';
import * as objectUtility from '../../utilities/objectUtility';
import * as webtopUtility from '../../utilities/webtopUtility';
import * as qualificationRateApi from '../../apis/qualificationRateApi';
import DefaultContentPromptControl from '../DefaultContentPromptControl';
import LoadingControl from '../LoadingControl';

class QualificationRateChart extends Component {
    constructor(props) {
        super(props);
        this.state = {
            isLoading: false,
        };
        this.averageLineValue = '';
        this.averageLineValue = '';
    }

    render() {
        const { params, componentState, lang, chartConfig, dataSource } = this.props;

        if (componentState == 'archived') {
            return null;
        }

        const { isLoading } = this.state;
        const { timeFrom, timeTo, limit, codes, reportGroupType, reportDurationType, beginTime, partId } = params || {};
        const chartClassName = isLoading || !dataSource ? 'v-hide-div' : 'v-report-chart';

        let subTitle = '';
        const isCycle = reportGroupType == 'cycle' && ((timeFrom && timeTo) || limit || codes);
        const isRegion = reportGroupType == 'region' && ((timeFrom && timeTo) || limit || codes);
        const isTime = reportGroupType == 'period' && beginTime && reportDurationType;
        if (!(isCycle || isRegion || isTime)) {
            subTitle = lang.noSelectedSamples;
        }
        if (!partId) {
            subTitle = lang.noSelectedPart;
        }

        let chartBorder = null;
        const { borderWidth, borderType, borderColor } = chartConfig || {};
        if (borderWidth && borderColor) {
            chartBorder = {
                border: `${borderWidth}px ${borderType} ${borderColor}`,
            };
        }

        if (componentState == 'export') {
            return (
                <div className="v-relative-wrapper" style={chartBorder}>
                    <div ref="qualificationRateChart" className="v-report-chart"></div>
                    <div className="v-PartSizeQualificationRate-chart-label" ref="averageLineDOM"></div>
                    <div className="v-PartSizeQualificationRate-chart-label" ref="alarmLineDOM"></div>
                </div>
            );
        }

        return (
            <div className="v-relative-wrapper v-background-color-white" style={chartBorder}>
                <LoadingControl isLoading={isLoading} />
                <DefaultContentPromptControl isShow={!dataSource && !isLoading} title={lang.qualificationRateChart} subTitle={subTitle} />
                <div className={chartClassName}>
                    <div ref="qualificationRateChart" className="v-report-chart"></div>
                    <div className="v-PartSizeQualificationRate-chart-label" ref="averageLineDOM"></div>
                    <div className="v-PartSizeQualificationRate-chart-label" ref="alarmLineDOM"></div>
                </div>
            </div>
        );
    }

    componentDidMount() {
        this.isMountedFlag = true;
        const { onLoaded, componentState, dataStatus } = this.props;

        if (dataStatus != null && dataStatus != 100) {
            if (componentState != 'archived') {
                this.setQualificationRateChart();
                this.setChartLineLabel();
            }

            if (componentState == 'export' || componentState == 'archived') {
                onLoaded && onLoaded();
            }
            return;
        }
        this.getQualificationRateChartData();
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
        const { onLoaded, componentState, params, chartConfig, dataSource, dataStatus, isMoving } = this.props;
        const isUpdateData = !objectUtility.isEqualObj(params, nextProps.params);
        if (isUpdateData) {
            this.getQualificationRateChartData();
        }

        if (componentState != 'archived') {
            const isUpdateChart =
                dataSource != nextProps.dataSource || isMoving != nextProps.isMoving || !objectUtility.isEqualObj(chartConfig, nextProps.chartConfig);

            if (isUpdateChart) {
                this.setQualificationRateChart();
            }
            this.setChartLineLabel();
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

    setQualificationRateChart() {
        const { lang, params, chartConfig, dataSource, isMoving } = this.props;
        const chartSet = Object.assign({}, params, chartConfig, { lang, isShowTooltip: !isMoving });
        const option = chartUtility.setQualificationRateChart(dataSource, chartSet, (average, alarm) => {
            this.averageLineValue = average && parseFloat(average);
            this.alarmLineValue = alarm;
        });
        this.myChart && rendererUtility.disposeChart(this.myChart);
        this.myChart = rendererUtility.renderChart(this.refs.qualificationRateChart);
        this.myChart.setOption(option);
    }

    setChartLineLabel() {
        const { showFormatter } = this.props.chartConfig || {};
        const $chart = reactDOM.findDOMNode(this.refs.qualificationRateChart);
        const $averageLineDOM = reactDOM.findDOMNode(this.refs.averageLineDOM);
        const $alarmLineDOM = reactDOM.findDOMNode(this.refs.alarmLineDOM);
        const parentHeight = $chart && $chart.offsetHeight;
        let average = this.averageLineValue;
        let alarm = this.alarmLineValue;
        if (!$averageLineDOM || !$alarmLineDOM) {
            return;
        }
        if (average != null) {
            const top = (parentHeight * (100 - average)) / 100;
            average = objectUtility.toFixed(average, 1);
            $averageLineDOM.style.top = `${top}px`;
            $averageLineDOM.style.color = webtopUtility.getBlackColor();
            $averageLineDOM.innerHTML = showFormatter == 'percentage' ? `${average}%` : average;
        }
        if (alarm != null) {
            const top = (parentHeight * (100 - alarm)) / 100;
            alarm = objectUtility.toFixed(alarm, 1);
            $alarmLineDOM.style.top = `${top}px`;
            $alarmLineDOM.style.color = webtopUtility.getBlackColor();
            $alarmLineDOM.innerHTML = showFormatter == 'percentage' ? `${alarm}%` : alarm;
        }
    }

    getQualificationRateChartData() {
        const { onDataRequest, setError } = this.props;
        const options = this.setRequestArgs();
        if (!options) {
            onDataRequest && onDataRequest(null, 600);
            return null;
        }
        onDataRequest && onDataRequest(null, 100);
        qualificationRateApi
            .getQualificationRate(options)
            .then(({ request, body }) => {
                if (this.isMountedFlag) {
                    onDataRequest && onDataRequest(body.qualityStatistics, 200);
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
        const {
            partId,
            isTrendSelected,
            isSpecSelected,
            isRejectSelected,
            isUndeterminedSelected,
            timeFrom,
            timeTo,
            codes,
            limit,
            reportDurationType,
            reportGroupType,
            beginTime,
        } = this.props.params || {};
        let options = null;
        let durationType = reportDurationType ? parseInt(reportDurationType, 10) : reportDurationType;
        const isCycle = reportGroupType == 'cycle' && ((timeFrom && timeTo) || limit || codes);
        const isRegion = reportGroupType == 'region' && ((timeFrom && timeTo) || limit || codes);
        const isTime = reportGroupType == 'period' && beginTime && reportDurationType;
        if (partId && (isCycle || isRegion || isTime)) {
            options = {
                modelId: partId,
                reportGroupType: reportGroupType || 'cycle',
                reportDurationType: durationType,
                timeFrom: timeFrom,
                timeTo: timeTo,
                limit: limit,
                codes: codes,
                beginTime: beginTime,
                isTrendSelected: isTrendSelected,
                isSpecSelected: isSpecSelected,
                isRejectSelected: isRejectSelected,
                isUndeterminedSelected: isUndeterminedSelected,
            };
        }
        return options;
    }
}

export default reduxUtility.connectComponent({
    component: QualificationRateChart,
    stateProps: ['lang'],
    actionProps: ['setError'],
});
