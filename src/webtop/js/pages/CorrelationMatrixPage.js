/**
 * Created by Administrator on 2016-7-6.
 */
import React, { Component } from 'react';
import PropTypes from 'prop-types';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';

import CorrelationScatterChart from '../components/CorrelationScatterChart';
import CorrelationTrendChart from '../components/CorrelationTrendChart';
import FeaturesMultipleTree from '../components/FeaturesMultipleTree';
import LoadingControl from 'LoadingControl';
import PointsCorrelationTable from '../components/PointsCorrelationTable';
import SamplesSettingCard from '../components/SamplesSettingCard';
import { Button, Card, Radio, Checkbox, message } from 'antd';
const RadioGroup = Radio.Group;

import * as metricSetApi from '../apis/metricSetApi';
import * as correlationApi from '../apis/correlationApi';

class CorrelationMatrixPage extends Component {
    constructor(props) {
        super(props);
        let sampleCache = webtop.getLocalStorageItem('sampleSetting');
        const { timeFrom, timeTo, codes, limit } = (sampleCache && webtop.jsonParse(sampleCache)) || {};
        this.state = {
            dimensionIds: [],
            sampleParams: {
                timeFrom: timeFrom,
                timeTo: timeTo,
                codes: codes || '',
                limit: limit || 50,
            },
            isShowEmpty: true,
            chartType: 'line',
            metricSet: null,
            correlations: null,
            isLoading: false,
            isMetricSetLoading: false,
        };
    }

    render() {
        const { lang, parts } = this.props;
        const { sampleParams, metricSet, dimensionIds, chartType, isShowEmpty, correlations, isLoading, isMetricSetLoading } = this.state;
        const { partId, regionId } = this.props.params;

        const model = parts && partId && parts.getById(partId);
        const disabled = chartType == 'scatter';

        const cardTitleHtml = (
            <div>
                <RadioGroup value={chartType} onChange={this.handleChartTypeChange.bind(this)}>
                    <Radio key="line" value="line">
                        {lang.tendencyChart}
                    </Radio>
                    <Radio key="scatter" value="scatter">
                        {lang.scatter}
                    </Radio>
                </RadioGroup>
                <div className="v-card-head-checkbox">
                    <Checkbox checked={isShowEmpty} disabled={disabled} onChange={this.handleIsShowNullValueChange.bind(this)}>
                        {lang.isShowNullValue}
                    </Checkbox>
                </div>
            </div>
        );

        const treeStyle = {
            minHeight: 'calc(100vh - 460px)',
            maxHeight: 'calc(100vh - 400px)',
            overflow: 'auto',
        };

        const exportUrl = `/export/CorrelationMatrixExport`;
        const exportData = this.getExportData();
        const exportForm = (
            <form className="excelExportForm" action={exportUrl} method="Post">
                <input type="hidden" name="exportDataPost" value={exportData} />
                <Button
                    className="exportDataButton v-export-font-color"
                    type="ghost"
                    htmlType="submit"
                    style={{ border: 'none', position: 'relative', top: '-4px' }}
                >
                    {lang.export}
                </Button>
            </form>
        );

        return (
            <div className="v-normal-container">
                <div className="v-part-form-container">
                    <SamplesSettingCard data={sampleParams} onChange={this.getSamplesSettingFormData.bind(this)}></SamplesSettingCard>
                    <Card title={lang.pointSelect}>
                        <FeaturesMultipleTree
                            style={treeStyle}
                            multiple={true}
                            lang={lang}
                            regionId={regionId}
                            model={model}
                            current={dimensionIds}
                            partId={partId}
                            onPointIdChange={this.getTrendDimensionIds.bind(this)}
                        ></FeaturesMultipleTree>
                    </Card>
                    <div className="v-query-btn">
                        <Button type="primary" loading={isLoading} disabled={isLoading} onClick={this.handleQueryCorrelationMatrixData.bind(this)}>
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
                        <PointsCorrelationTable
                            model={model}
                            lang={lang}
                            tableColumns={dimensionIds}
                            correlations={correlations}
                            metricSet={metricSet}
                            pageSize={50}
                            chartType={chartType}
                            onChange={this.getScatterDimensionIds.bind(this)}
                        />
                        <div className="v-border-top">
                            {isMetricSetLoading ? (
                                <div style={{ height: 'calc(100vh - 610px)' }}>
                                    <LoadingControl isLoading={isMetricSetLoading} />
                                </div>
                            ) : (
                                <Card title={cardTitleHtml} extra={exportForm}>
                                    {chartType == 'scatter' ? (
                                        <CorrelationScatterChart
                                            style={{ height: 'calc(100vh - 610px)', width: 'calc(100vh - 610px)' }}
                                            data={metricSet}
                                            animation={false}
                                            dimensionIds={dimensionIds}
                                        />
                                    ) : (
                                        <CorrelationTrendChart
                                            style={{ height: 'calc(100vh - 610px)' }}
                                            chartData={metricSet}
                                            animation={false}
                                            chartSet={{ isShowEmpty }}
                                        />
                                    )}
                                </Card>
                            )}
                        </div>
                    </div>
                )}
            </div>
        );
    }

    componentWillMount() {
        const { appState } = this.props;
        const isLite = webtop.isLiteApp(appState);
        isLite && this.context.router.push('/liteInfo');
    }

    componentDidMount() {
        this.isMountedFlag = true;
    }

    componentWillReceiveProps(nextProps) {
        const { partId, regionId } = nextProps.params;
        const isUpdate = partId != this.props.params.partId || regionId != this.props.params.regionId;
        if (isUpdate) {
            this.setState({
                dimensionIds: null,
            });
        }
    }

    componentWillUnmount() {
        this.isMountedFlag = false;
    }

    handleIsShowNullValueChange(e) {
        this.setState({
            isShowEmpty: e.target.checked,
        });
    }

    handleChartTypeChange(e) {
        this.setState({
            chartType: e.target.value,
            metricSet: null,
        });
    }

    getSamplesSettingFormData(values) {
        this.setState({
            sampleParams: values,
        });
        webtop.setLocalStorageItem('sampleSetting', JSON.stringify(values));
    }

    getTrendDimensionIds(keys) {
        this.setState({
            dimensionIds: keys,
        });
    }

    getScatterDimensionIds(keys) {
        this.setState({
            scatterDimensionIds: keys,
        });
        const { sampleParams } = this.state;
        this.listMetricsRequest(keys, sampleParams);
    }

    handleQueryCorrelationMatrixData() {
        const { sampleParams, dimensionIds } = this.state;
        this.handleGetCorrelationMatrixData(sampleParams, dimensionIds);
    }

    handleGetCorrelationMatrixData(sampleParams, dimensionIds) {
        if (this.state.isLoading) {
            return false;
        }
        const options = this.setCorrelationMatrixRequestParams(sampleParams, dimensionIds);
        options &&
            this.setState(
                {
                    isLoading: true,
                    metricSet: null,
                },
                () => {
                    this.correlationMatrixDataRequest(options);
                },
            );
    }

    correlationMatrixDataRequest(options) {
        correlationApi
            .getCorrelationMatrixData(options)
            .then(({ response, body }) => {
                if (this.isMountedFlag) {
                    this.setState({
                        correlations: body.correlations,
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

    setCorrelationMatrixRequestParams(sampleParams, dimensionIds) {
        const { partId, regionId } = this.props.params;
        if (!sampleParams || !partId) {
            return;
        }
        if (!dimensionIds || !dimensionIds.length) {
            const { lang } = this.props;
            message.error(lang.noPointSelect);
            return null;
        }

        const { limit, timeFrom, timeTo, codes } = sampleParams || {};
        return {
            limit: limit,
            timeFrom: timeFrom,
            timeTo: timeTo,
            codes: codes,
            includeMetricSet: false,
            dimensionIds: dimensionIds,
            diligentMode: true,
            modelId: partId,
            regionId: regionId,
        };
    }

    listMetricsRequest(dimensionIds, sampleParams) {
        if (!dimensionIds && !sampleParams) {
            return;
        }
        const { limit, timeFrom, timeTo, codes } = sampleParams || {};
        const options = {
            limit: limit,
            timeFrom: timeFrom,
            timeTo: timeTo,
            codes: codes,
            includeMetricSet: false,
            dimensionIds: dimensionIds,
            diligentMode: true,
        };
        this.setState(
            {
                isMetricSetLoading: true,
            },
            () => {
                metricSetApi
                    .getMetricSet(options)
                    .then(({ request, body }) => {
                        if (this.isMountedFlag) {
                            this.setState({
                                metricSet: body.metricSet,
                                isMetricSetLoading: false,
                            });
                        }
                    })
                    .catch((err) => {
                        if (this.isMountedFlag) {
                            this.setState({
                                metricSet: null,
                                isMetricSetLoading: false,
                            });
                            this.props.setError(err);
                        }
                    });
            },
        );
    }

    getExportData() {
        const { sampleParams, scatterDimensionIds, dimensionIds, chartType } = this.state;
        const { partId, regionId } = this.props.params;
        let pointIds = dimensionIds;
        if (chartType == 'scatter') {
            pointIds = scatterDimensionIds;
        }
        const { limit, timeFrom, timeTo, codes } = sampleParams || {};
        return JSON.stringify({
            ModelId: parseInt(partId, 10),
            Codes: codes,
            Limit: limit,
            TimeFrom: timeFrom,
            TimeTo: timeTo,
            dimensionIds: dimensionIds,
            regionId: parseInt(regionId, 10),
        });
    }
}

CorrelationMatrixPage.contextTypes = {
    router: PropTypes.object.isRequired,
};

export default reduxUtility.connectComponent({
    component: CorrelationMatrixPage,
    stateProps: ['appState', 'lang', 'parts'],
    actionProps: ['setError'],
});
