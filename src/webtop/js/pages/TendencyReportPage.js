import React, { Component } from 'react';
import * as objectUtility from '../utilities/objectUtility';
import * as reduxUtility from '../utilities/reduxUtility';

import TendencyMetricChart from '../components/TendencyMetricsChart';
import TendencyMetricGrid from '../components/TendencyMetricsGrid';

import * as metricSetApi from '../apis/metricSetApi';

import { Row, Col, Radio, Checkbox } from 'antd';
const RadioGroup = Radio.Group;

class TendencyReportPage extends Component {
    constructor() {
        super();
        this.state = {
            chartType: 'line',
            isShowNullValue: false,
            valueType: 'deviation',
            tendencyMetrics: null,
        };
    }

    render() {
        const { lang } = this.props;
        const { chartType, valueType, isShowNullValue, tendencyMetrics } = this.state;

        let statistics = [];
        if (tendencyMetrics && tendencyMetrics.dimensions) {
            statistics = this.trimStatisticsData(tendencyMetrics.dimensions);
        }
        const chartSet = {
            chartType: chartType,
            valueType: valueType,
            isShowNullValue: isShowNullValue,
        };

        return (
            <div>
                <Row>
                    <Col span="24">
                        <Row>
                            <Col>
                                <br />
                            </Col>
                        </Row>
                        <Row>
                            <Col span="2">&nbsp;</Col>
                            <Col span="8">
                                {lang.chartType}:
                                <RadioGroup value={chartType} onChange={this.handleChartTypeChanged.bind(this)}>
                                    <Radio key="line" value="line">
                                        {lang.line}
                                    </Radio>
                                    <Radio key="bar" value="bar">
                                        {lang.bar}
                                    </Radio>
                                </RadioGroup>
                            </Col>
                            <Col span="8">
                                {lang.showValue}:
                                <RadioGroup value={valueType} onChange={this.handleValueTypeChanged.bind(this)}>
                                    <Radio key="a" value="deviation">
                                        {lang.deviation}
                                    </Radio>
                                    <Radio key="b" value="measured">
                                        {lang.measured}
                                    </Radio>
                                </RadioGroup>
                            </Col>
                            <Col span="6">
                                {lang.others}:
                                <label>
                                    <Checkbox defaultChecked={isShowNullValue} onChange={this.handleShowNullValueChanged.bind(this)} /> {lang.isShowNullValue}
                                </label>
                            </Col>
                        </Row>
                        <Row>
                            <Col>
                                <TendencyMetricChart chartData={tendencyMetrics} chartSet={chartSet} />
                            </Col>
                        </Row>
                        <Row>
                            <Col>
                                <TendencyMetricGrid statistics={statistics} valueType={valueType} lang={lang} />
                            </Col>
                        </Row>
                    </Col>
                </Row>
            </div>
        );
    }

    componentDidMount() {
        const { location } = this.props;
        const { dimensionId, limit, codes, timeFrom, timeTo } = (location && location.query) || {};
        const options = {
            dimensionIds: [dimensionId],
            limit: limit,
            codes: codes,
            timeFrom: timeFrom,
            timeTo: timeTo,
            includeDimensionStatistic: true,
        };
        this.listMetricsRequest(options);
    }

    componentWillUnmount() {
        this.isMountedFlag = false;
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

    listMetricsRequest(options) {
        metricSetApi
            .getDimensionMetricSet(options)
            .then(({ request, body }) => {
                if (this.isMountedFlag) {
                    this.setState({
                        tendencyMetrics: body.metricSet,
                    });
                }
            })
            .catch((err) => {
                if (this.isMountedFlag) {
                    this.props.setError(err);
                }
            });
    }
}

export default reduxUtility.connectComponent({
    component: TendencyReportPage,
    stateProps: ['lang'],
    actionProps: ['setError'],
});
