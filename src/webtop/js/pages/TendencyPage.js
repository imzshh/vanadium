import React, { Component } from 'react';
import DateTime from '../utilities/DateTime';
import * as objectUtility from '../utilities/objectUtility';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';

import LoadingControl from 'LoadingControl';
import SamplesSettingCard from '../components/SamplesSettingCard';
import TendencyMetricChart from '../components/TendencyMetricsChart';
import TendencyMetricGrid from '../components/TendencyMetricsGrid';
import { Radio, Form, Checkbox, Card, Button, message } from 'antd';
const RadioGroup = Radio.Group;
const RadioButton = Radio.Button;
const FormItem = Form.Item;

import ExportAction from '../actions/exportActions';
import * as activityApi from '../apis/activityApi';
import * as metricSetApi from '../apis/metricSetApi';

class TendencyPage extends Component {
    constructor(props) {
        super(props);
        let sampleCache = webtop.getLocalStorageItem('sampleSetting');
        const { timeFrom, timeTo, codes, limit } = (sampleCache && webtop.jsonParse(sampleCache)) || {};
        this.state = {
            chartType: 'line',
            isShowNullValue: false,
            valueType: 'deviation',
            isShowCodeModal: false,
            sampleVisible: false,
            sampleFormData: {
                timeFrom: timeFrom,
                timeTo: timeTo,
                codes: codes || '',
                limit: limit || 50,
            },
            tendencyMetrics: {},
            dimensionActivities: null,
            isLoading: false,
        };
    }

    render() {
        const { lang } = this.props;
        const { partId, pointId } = this.props.params;
        const { sampleFormData, tendencyMetrics, chartType, valueType, isShowNullValue, dimensionActivities, isLoading } = this.state;

        let statistics = [];
        if (tendencyMetrics.dimensions) {
            statistics = this.trimStatisticsData(tendencyMetrics.dimensions);
        }
        const chartSet = {
            chartType: chartType,
            valueType: valueType,
            isShowNullValue: isShowNullValue,
        };

        const switchHtml = (
            <Form inline>
                <FormItem>
                    <span style={{ fontSize: '12px' }}>{lang.chartType} : </span>
                    <RadioGroup value={this.state.chartType} size="default" onChange={this.handleChartTypeChanged.bind(this)}>
                        <RadioButton key="line" value="line">
                            {lang.line}
                        </RadioButton>
                        <RadioButton key="bar" value="bar">
                            {lang.bar}
                        </RadioButton>
                    </RadioGroup>
                </FormItem>
                <FormItem>
                    <span style={{ fontSize: '12px' }}>{lang.showValue} : </span>
                    <RadioGroup value={this.state.valueType} size="default" onChange={this.handleValueTypeChanged.bind(this)}>
                        <RadioButton key="a" value="deviation">
                            {lang.deviation}
                        </RadioButton>
                        <RadioButton key="b" value="measured">
                            {lang.measured}
                        </RadioButton>
                    </RadioGroup>
                </FormItem>
                <FormItem>
                    <Checkbox defaultChecked={this.state.isShowNullValue} onChange={this.handleShowNullValueChanged.bind(this)}>
                        {lang.isShowNullValue}
                    </Checkbox>
                </FormItem>
            </Form>
        );

        const { codes, limit, timeFrom, timeTo } = sampleFormData || {};
        const exportUrl = `/export/dimensionTendency?modelId=${partId}&dimensionId=${pointId}&Codes=${codes}&limit=${limit}&timeFrom=${timeFrom}&timeTo=${timeTo}`;

        return (
            <div className="v-normal-container">
                <div className="v-part-form-container">
                    <SamplesSettingCard data={sampleFormData} onChange={this.getSamplesSettingFormData.bind(this)} />
                    <div className="v-query-btn">
                        <Button type="primary" loading={isLoading} disabled={isLoading} onClick={this.getMetricsSet.bind(this)}>
                            {lang.query}
                        </Button>
                    </div>
                </div>
                {isLoading ? (
                    <div className="v-part-chart-container">
                        <LoadingControl isLoading={isLoading} />
                    </div>
                ) : (
                    <div className="v-part-chart-container">
                        <Card title={switchHtml} extra={<a href={exportUrl}>{lang.export}</a>}>
                            <TendencyMetricChart activities={dimensionActivities} chartData={tendencyMetrics} chartSet={chartSet} animation={false} />
                        </Card>
                        <TendencyMetricGrid statistics={statistics} valueType={valueType} lang={lang} />
                    </div>
                )}
            </div>
        );
    }

    componentDidMount() {
        this.isMountedFlag = true;
        this.getMetricsSet(false);
    }

    componentDidUpdate(nextProps, nextState) {
        const isUpdate = nextProps.params.pointId != this.props.params.pointId;
        if (isUpdate) {
            this.getMetricsSet();
        }
    }

    componentWillUnmount() {
        this.isMountedFlag = false;
    }

    getSamplesSettingFormData(values) {
        this.setState({
            sampleFormData: values,
        });
        webtop.setLocalStorageItem('sampleSetting', JSON.stringify(values));
    }

    handleChartTypeChanged(e) {
        this.setState({
            chartType: e.target.value,
        });
    }

    handleValueTypeChanged(e) {
        this.setState({
            valueType: e.target.value,
        });
    }

    handleShowNullValueChanged(e) {
        this.setState({
            isShowNullValue: e.target.checked,
        });
    }

    trimStatisticsData(dimensions) {
        let statistics = [];
        if (dimensions) {
            dimensions.forEach((dimension) => {
                let statistic = dimension.statistic,
                    key;
                let obj = {
                    key: dimension.id,
                    name: dimension.name,
                };
                for (key in statistic) {
                    let value = objectUtility.toFixed(statistic['' + key], 2);
                    if (key == 'percentageInSpec') {
                        value = value + '%';
                    } else if (key == 'amount') {
                        value = statistic['' + key];
                    }
                    obj['' + key] = value;
                }
                statistics.push(obj);
            });
        }
        return statistics;
    }

    handleExportPdf() {
        const options = this.setRequestParams();
        options && ExportAction('tendencyReport', options);
    }

    getMetricsSet(isPrompt = true) {
        if (this.state.isLoading) {
            return;
        }
        const options = this.setRequestParams(isPrompt);
        options &&
            this.setState(
                {
                    isLoading: true,
                },
                () => {
                    this.metricSetDataRequest(options);
                },
            );
    }

    getDimensionActivities(metricSet) {
        const { pointId } = this.props.params;
        const { dimensions } = metricSet || {};
        let timeFrom = '',
            timeTo = '';
        if (dimensions && dimensions[0]) {
            const { metrics } = dimensions[0];
            if (metrics && metrics.length) {
                const firstMetrics = metrics[0];
                if (firstMetrics.time) {
                    timeFrom = DateTime.parse(firstMetrics.time).toString();
                }
                const lastMetrics = metrics[metrics.length - 1];
                if (lastMetrics.time) {
                    timeTo = DateTime.parse(lastMetrics.time).toString();
                }
            }
        }
        let dimensionId = parseInt(pointId, 10);
        if (!dimensionId) {
            return;
        }
        const options = {
            dimensionId: dimensionId,
            timeFrom: timeFrom,
            timeTo: timeTo,
            orderBy: 'occurredAt',
        };
        this.dimensionActivitiesRequest(metricSet, options);
    }

    setRequestParams(isPrompt = true) {
        const { pointId } = this.props.params;
        let dimensionId = parseInt(pointId, 10);
        if (!dimensionId) {
            const { lang } = this.props;
            isPrompt && message.error(lang.noPointSelect);
            return null;
        }
        const { timeFrom, timeTo, codes, limit } = this.state.sampleFormData || {};
        return {
            timeFrom: timeFrom,
            timeTo: timeTo,
            codes: codes,
            limit: limit,
            dimensionIds: [dimensionId],
            includeDimensionStatistic: true,
        };
    }

    metricSetDataRequest(options) {
        let metricSet = null;
        metricSetApi
            .getDimensionMetricSet(options)
            .then(({ request, body }) => {
                if (this.isMountedFlag) {
                    metricSet = body.metricSet;
                }
            })
            .then(() => {
                this.getDimensionActivities(metricSet);
            })
            .catch((err) => {
                if (this.isMountedFlag) {
                    this.setState({
                        isLoading: false,
                    });
                    this.props.setError(err);
                }
            });
    }

    dimensionActivitiesRequest(metricSet, options) {
        activityApi
            .listDimensionActivities(options)
            .then(({ response, body }) => {
                if (this.isMountedFlag) {
                    this.setState({
                        tendencyMetrics: metricSet,
                        dimensionActivities: body.activities,
                        isLoading: false,
                    });
                }
            })
            .catch((err) => {
                if (this.isMountedFlag) {
                    this.setState({
                        isLoading: false,
                    });
                    this.props.setError(err);
                }
            });
    }
}

export default reduxUtility.connectComponent({
    component: TendencyPage,
    stateProps: ['lang'],
    actionProps: ['setError'],
});
