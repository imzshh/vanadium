/**
 * Created by benyue.liu on 2017/5/18.
 */
import React, { Component } from 'react';
import reactDOM from 'react-dom';
import DateTime from '../../utilities/DateTime';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as chartUtility from '../../utilities/chartUtility';
import * as objectUtility from '../../utilities/objectUtility';
import * as webtopUtility from '../../utilities/webtopUtility';
import * as rendererUtility from '../../utilities/rendererUtility';
import * as typeUtility from '../../utilities/typeUtility';
import * as qualificationRateApi from '../../apis/qualificationRateApi';
import DefaultContentPromptControl from '../DefaultContentPromptControl';
import LoadingControl from '../LoadingControl';
import PartSizeQualificationRateTable from './PartSizeQualificationRateTable';
import { Input } from 'antd';

class PartSizeQualificationRateChart extends Component {
    constructor(props) {
        super(props);
        this.state = {
            isLoading: false,
            barLabels: [],
        };
        this.averageLineValue = '';
        this.averageLineValue = '';
    }

    render() {
        const { params, chartConfig, componentState, lang, dataSource, title } = this.props;

        if (componentState == 'archived') {
            return null;
        }

        const { isLoading, barLabels } = this.state;
        const { countBy, isTrendSelected, isSpecSelected, isRejectSelected, partId, regionId, isUndeterminedSelected, timeFrom, timeTo, limit, codes } =
            params || {};
        const tableParams = { countBy, isTrendSelected, isSpecSelected, isRejectSelected, isUndeterminedSelected };
        const contentClassName = isLoading || !dataSource ? 'v-hide-div' : 'v-relative-wrapper';

        let subTitle = '';
        if (!((timeFrom && timeTo) || limit || codes)) {
            subTitle = lang.noSelectedSamples;
        }
        if (!partId && !regionId) {
            subTitle = lang.noPointSelect;
        }

        const { borderWidth, borderColor, borderType } = chartConfig || {};
        let borderStyle = null;
        if (borderWidth && borderColor) {
            borderStyle = {
                border: `${borderWidth}px ${borderType} ${borderColor}`,
            };
        }

        const { beginTime } = this.getFirstSampleInfo() || {};
        const { endTime, lastWeek } = this.getLastSampleInfo() || {};

        let labelLen = (barLabels && barLabels.length) || 1;

        if (componentState == 'export') {
            return (
                <div className="v-relative-wrapper v-background-color-white" style={borderStyle}>
                    <div className="v-PartSizeQualificationRate-header">
                        <div className="v-PartSizeQualificationRate-header">
                            <div className="v-PartSizeQualificationRate-header-line">
                                <div>
                                    <span className="v-line-item v-mean-pass-rate-line"></span>
                                    <span>{lang.meanQualificationRate}</span>
                                </div>
                                <div style={{ marginTop: 10 }}>
                                    <span className="v-line-item v-alarm-line"></span>
                                    <span>{lang.alarmLine}</span>
                                </div>
                            </div>
                            <div className="v-PartSizeQualificationRate-header-title">
                                <Input type="textarea" value={title} className="v-textarea v-text-input" autosize={{ maxRows: 3 }} />
                                <div className="v-shade-container"></div>
                            </div>
                            <div className="v-PartSizeQualificationRate-header-time">
                                <span style={{ marginRight: 20 }}>{beginTime ? `Form: ${beginTime}` : ''}</span>
                                <span>{beginTime ? `To: ${endTime}` : ''}</span>
                            </div>
                            <div className="v-PartSizeQualificationRate-header-sample">{lastWeek}</div>
                        </div>
                    </div>
                    <div className="v-PartSizeQualificationRate-chart">
                        <div ref="partSizeQRChart" className="v-report-chart" />
                        <div className="v-PartSizeQualificationRate-chart-label" ref="averageLineDOM"></div>
                        <div className="v-PartSizeQualificationRate-chart-label" ref="alarmLineDOM"></div>
                        <ul className="v-PartSizeQualificationRate-bar-label">
                            {barLabels &&
                                barLabels.map((label) => {
                                    return <li style={{ width: `${100 / labelLen}%` }}>&nbsp;{label}&nbsp;</li>;
                                })}
                        </ul>
                    </div>
                    <div className="v-PartSizeQualificationRate-table">
                        <PartSizeQualificationRateTable data={dataSource} params={tableParams} />
                    </div>
                </div>
            );
        }

        return (
            <div className="v-relative-wrapper v-background-color-white" style={borderStyle}>
                <LoadingControl isLoading={isLoading} />
                <DefaultContentPromptControl isShow={!dataSource && !isLoading} title={lang.partSizeQualificationRateChart} subTitle={subTitle} />
                <div className={contentClassName}>
                    <div className="v-PartSizeQualificationRate-header">
                        <div className="v-PartSizeQualificationRate-header-line">
                            <div>
                                <span className="v-line-item v-mean-pass-rate-line"></span>
                                <span>{lang.meanQualificationRate}</span>
                            </div>
                            <div style={{ marginTop: 10 }}>
                                <span className="v-line-item v-alarm-line"></span>
                                <span>{lang.alarmLine}</span>
                            </div>
                        </div>
                        <div className="v-PartSizeQualificationRate-header-title">
                            <Input
                                type="textarea"
                                value={title}
                                className={`v-textarea v-text-input`}
                                autosize={{ maxRows: 3 }}
                                onFocus={this.handleTitleFocus.bind(this)}
                                onBlur={this.handleTitleBlur.bind(this)}
                                onChange={this.handleTitleChange.bind(this)}
                            />
                            {componentState == 'view' && <div className="v-shade-container"></div>}
                        </div>
                        <div className="v-PartSizeQualificationRate-header-time">
                            <span style={{ marginRight: 20 }}>{beginTime ? `Form: ${beginTime}` : ''}</span>
                            <span>{endTime ? `To: ${endTime}` : ''}</span>
                        </div>
                        <div className="v-PartSizeQualificationRate-header-sample">{lastWeek}</div>
                    </div>
                    <div className="v-PartSizeQualificationRate-chart">
                        <div ref="partSizeQRChart" className="v-report-chart" />
                        <div className="v-PartSizeQualificationRate-chart-label" ref="averageLineDOM"></div>
                        <div className="v-PartSizeQualificationRate-chart-label" ref="alarmLineDOM"></div>
                        <ul className="v-PartSizeQualificationRate-bar-label">
                            {barLabels &&
                                barLabels.map((label) => {
                                    return <li style={{ width: `${100 / labelLen}%` }}>&nbsp;{label}&nbsp;</li>;
                                })}
                        </ul>
                    </div>
                    <div className="v-PartSizeQualificationRate-table">
                        <PartSizeQualificationRateTable data={dataSource} params={tableParams} />
                    </div>
                </div>
            </div>
        );
    }

    componentDidMount() {
        this.isMountedFlag = true;
        const { onLoaded, componentState, dataStatus, chartConfig } = this.props;

        const { DataSourceName } = chartConfig || {};

        this.setLoadDataTimeout();

        if (dataStatus != null && dataStatus != 100) {
            if (componentState != 'archived') {
                this.setQualificationRateChart();
                this.setChartLineLabel();
            }

            if (componentState == 'archived' || componentState == 'export') {
                this.removeLoadDataTimeout();
                onLoaded && onLoaded();
            }
            return;
        }
        if (!DataSourceName) {
            this.getQualificationRateChartData();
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
        const { onLoaded, componentState, params, chartConfig, dataSource, dataStatus, isMoving } = this.props;
        const { DataSourceName } = chartConfig || {};
        const nextConfig = nextProps.chartConfig || {};
        let isUpdateData = !objectUtility.isEqualObj(params, nextProps.params) || DataSourceName != nextConfig.DataSourceName;

        if (!DataSourceName && isUpdateData) {
            this.getQualificationRateChartData();
        }

        if (componentState != 'archived') {
            let isUpdateChart =
                dataSource != nextProps.dataSource || isMoving != nextProps.isMoving || !objectUtility.isEqualObj(chartConfig, nextProps.chartConfig);

            if (isUpdateChart) {
                this.setQualificationRateChart();
            }
            this.setChartLineLabel();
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

    handleTitleFocus(e) {
        e.stopPropagation();
        const { onFocus } = this.props;
        onFocus && onFocus(e);
    }

    handleTitleBlur(e) {
        e.stopPropagation();
        const { onBlur } = this.props;
        onBlur && onBlur(e);
    }

    handleTitleChange(e) {
        e = e || window.event;
        e.preventDefault();
        e.stopPropagation();
        let value = e.target.value;
        const { onChange } = this.props;
        onChange && onChange(value);
    }

    getFirstSampleInfo() {
        const { dataSource, params } = this.props;
        const { countBy = 'byChar' } = params || {};
        let len = (dataSource && dataSource.length) || 0;
        for (let i = 0; i < len; i++) {
            const { beginTime, measuredCount, measuredPointCount, target } = dataSource[i];
            const { detail } = target || {};
            const { extraAttributes } = detail || {};
            if (countBy == 'byPoint' ? measuredPointCount : measuredCount) {
                return {
                    beginTime: beginTime ? DateTime.parse(beginTime).toString() : '',
                    firstWeek: (extraAttributes && extraAttributes.MeasurementSN) || '',
                };
            }
        }
        return null;
    }

    getLastSampleInfo() {
        const { dataSource, params } = this.props;
        const { countBy = 'byChar' } = params || {};
        let len = (dataSource && dataSource.length) || 0;
        for (let i = len - 1; 0 < i; i--) {
            const { beginTime, measuredCount, measuredPointCount, target } = dataSource[i];
            const { detail } = target || {};
            const { extraAttributes } = detail || {};
            if (countBy == 'byPoint' ? measuredPointCount : measuredCount) {
                return {
                    endTime: beginTime ? DateTime.parse(beginTime).toString() : '',
                    lastWeek: (extraAttributes && extraAttributes.MeasurementSN) || '',
                };
            }
        }
        return null;
    }

    setQualificationRateChart() {
        const { lang, params, chartConfig, dataSource, isMoving } = this.props;
        const chartSet = Object.assign({}, params, chartConfig, { lang, isShowTooltip: !isMoving });
        const option = chartUtility.setQualificationRateChart(dataSource, chartSet, (average, alarm, labels) => {
            this.averageLineValue = average && parseFloat(average);
            this.alarmLineValue = alarm;
            this.setState({
                barLabels: labels,
            });
        });
        this.myChart && rendererUtility.disposeChart(this.myChart);
        this.myChart = rendererUtility.renderChart(this.refs.partSizeQRChart);
        this.myChart.setOption(option);
    }

    setChartLineLabel() {
        const { showFormatter } = this.props.chartConfig || {};
        const $chart = reactDOM.findDOMNode(this.refs.partSizeQRChart);
        const $averageLineDOM = reactDOM.findDOMNode(this.refs.averageLineDOM);
        const $alarmLineDOM = reactDOM.findDOMNode(this.refs.alarmLineDOM);
        let parentHeight = $chart && $chart.offsetHeight;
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
            countBy = 'byChar',
            partId,
            regionId,
            isTrendSelected,
            isSpecSelected,
            isRejectSelected,
            isUndeterminedSelected,
            timeFrom,
            timeTo,
            codes,
            limit,
        } = this.props.params || {};
        let options = null;
        if ((partId || regionId) && ((timeFrom && timeTo) || limit || codes)) {
            let periodDate = new Date();
            options = {
                modelId: partId,
                regionId: regionId,
                reportGroupType: 'cycle',
                timeFrom: timeFrom,
                timeTo: timeTo,
                limit: limit,
                codes: codes,
                beginTime: periodDate,
                isTrendSelected: isTrendSelected,
                isSpecSelected: isSpecSelected,
                isRejectSelected: isRejectSelected,
                isUndeterminedSelected: isUndeterminedSelected,
                countBy: countBy,
            };
        }
        return options;
    }
}

export default reduxUtility.connectComponent({
    component: PartSizeQualificationRateChart,
    stateProps: ['lang', 'parts', 'projects', 'plants'],
    actionProps: ['setError'],
});
