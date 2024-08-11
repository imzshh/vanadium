/**
 * Created by Administrator on 2016-7-6.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';

import CorrelationTrendChart from '../components/CorrelationTrendChart';
import FeaturesMultipleTree from '../components/FeaturesMultipleTree';
import LoadingControl from 'LoadingControl';
import PointsCorrelationTable from '../components/PointsCorrelationTable';
import SamplesSettingCard from '../components/SamplesSettingCard';
import { Button, Card, Checkbox, message } from 'antd';

import * as correlationApi from '../apis/correlationApi';

class CorrelationTrendChartPage extends Component {
    constructor(props) {
        super(props);
        let sampleCache = webtop.getLocalStorageItem('sampleSetting');
        const { timeFrom, timeTo, codes, limit } = (sampleCache && webtop.jsonParse(sampleCache)) || {};
        this.state = {
            dimensionIds: null,
            sampleSet: {
                timeFrom: timeFrom,
                timeTo: timeTo,
                codes: codes || '',
                limit: limit || 50,
            },
            metricSet: null,
            isShowEmpty: true,
            correlations: null,
            isLoading: false,
        };
    }

    render() {
        const { lang } = this.props;
        const { regionId, partId } = this.props.params;
        const { sampleSet, dimensionIds = [], metricSet, correlations, isShowEmpty, isLoading } = this.state;

        const cardTitleHtml = (
            <Checkbox checked={isShowEmpty} onChange={this.handleIsShowNullValueChange.bind(this)}>
                {lang.isShowNullValue}
            </Checkbox>
        );

        const treeStyle = {
            minHeight: 'calc(100vh - 460px)',
            maxHeight: 'calc(100vh - 400px)',
            overflow: 'auto',
        };

        return (
            <div className="v-normal-container">
                <div className="v-part-form-container">
                    <SamplesSettingCard data={sampleSet} onChange={this.getSamplesSettingFormData.bind(this)} />
                    <Card title={lang.pointSelect}>
                        <FeaturesMultipleTree
                            style={treeStyle}
                            multiple={true}
                            regionId={regionId}
                            current={dimensionIds}
                            partId={partId}
                            onPointIdChange={this.getDimensionIds.bind(this)}
                        />
                    </Card>
                    <div className="v-query-btn">
                        <Button type="primary" loading={isLoading} disabled={isLoading} onClick={this.handleGetCorrelationTrendChartData.bind(this)}>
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
                        <Card title={cardTitleHtml} extra={<a>{lang.export}</a>}>
                            <CorrelationTrendChart
                                chartData={metricSet}
                                animation={false}
                                chartSet={{ isShowEmpty }}
                                style={{ height: 'calc(100vh - 600px)' }}
                            />
                        </Card>
                        <PointsCorrelationTable lang={lang} correlations={correlations} metricSet={metricSet} noCheck={true} />
                    </div>
                )}
            </div>
        );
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

    getSamplesSettingFormData(values) {
        this.setState({
            sampleSet: values,
        });
        webtop.setLocalStorageItem('sampleSetting', JSON.stringify(values));
    }

    getDimensionIds(value) {
        this.setState({
            dimensionIds: value,
        });
    }

    handleGetCorrelationTrendChartData() {
        if (this.state.isLoading) {
            return false;
        }
        const options = this.setCorrelationMatrixDataRequestParams();
        options &&
            this.setState(
                {
                    isLoading: true,
                },
                () => {
                    this.correlationMatrixDataRequest(options);
                },
            );
    }

    setCorrelationMatrixDataRequestParams() {
        const { partId, regionId } = this.props.params;
        const { dimensionIds, sampleSet } = this.state;
        if (!dimensionIds || !dimensionIds.length) {
            const { lang } = this.props;
            message.error(lang.noPointSelect);
            return null;
        }

        const { limit, timeFrom, timeTo, codes } = sampleSet || {};
        return {
            limit: limit,
            timeFrom: timeFrom,
            timeTo: timeTo,
            codes: codes,
            includeMetricSet: true,
            dimensionIds: dimensionIds,
            diligentMode: false,
            regionId: regionId,
            modelId: parseInt(partId, 10),
        };
    }

    correlationMatrixDataRequest(options) {
        correlationApi
            .getCorrelationMatrixData(options)
            .then(({ response, body }) => {
                if (this.isMountedFlag) {
                    this.setState({
                        correlations: body.correlations,
                        metricSet: body.metricSet,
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
    component: CorrelationTrendChartPage,
    stateProps: ['lang'],
    actionProps: ['setError'],
});
