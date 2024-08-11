/**
 * Created by Administrator on 2016-7-6.
 */
import React, { Component } from 'react';
import PropTypes from 'prop-types';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';

import CorrelationScatterChart from '../components/CorrelationScatterChart';
import LoadingControl from 'LoadingControl';
import PointsCorrelationTable from '../components/PointsCorrelationTable';
import PointsSelect from '../components/PointsSelect';
import SamplesSettingCard from '../components/SamplesSettingCard';
import { Button, Card, message } from 'antd';

import * as correlationApi from '../apis/correlationApi';

class CorrelationScatterPage extends Component {
    constructor(props) {
        super(props);
        let sampleCache = webtop.getLocalStorageItem('sampleSetting');
        const { timeFrom, timeTo, codes, limit } = (sampleCache && webtop.jsonParse(sampleCache)) || {};
        this.state = {
            firstDimensionIds: '',
            secondDimensionIds: '',
            sampleSet: {
                timeFrom: timeFrom,
                timeTo: timeTo,
                codes: codes || '',
                limit: limit || 50,
            },
            metricSet: null,
            correlations: null,
            isLoading: false,
        };
    }

    render() {
        const { lang } = this.props;
        const { regionId, partId } = this.props.params;
        const { sampleSet, metricSet, correlations, firstDimensionIds, secondDimensionIds, isLoading } = this.state;

        const { timeFrom, tomeTo, codes, limit } = sampleSet || {};
        const exportUrl = `/export/CorrelationScatterExport?ModelId=${partId}&DimensionId1=${firstDimensionIds}&DimensionId2=${secondDimensionIds}
                        &TimeFrom=${timeFrom}&TimeTo=${tomeTo}&Codes=${codes}&Limit=${limit}`;

        return (
            <div className="v-normal-container">
                <div className="v-part-form-container">
                    <SamplesSettingCard data={sampleSet} onChange={this.getSamplesSettingFormData.bind(this)} />
                    <Card title={lang.firstPointSelect}>
                        <PointsSelect
                            partId={partId}
                            width="100%"
                            regionId={regionId}
                            value={firstDimensionIds}
                            onSelected={this.getFirstDimensionIds.bind(this)}
                        />
                    </Card>
                    <Card title={lang.secondPointSelect}>
                        <PointsSelect
                            partId={partId}
                            width="100%"
                            regionId={regionId}
                            value={secondDimensionIds}
                            onSelected={this.getSecondDimensionIds.bind(this)}
                        />
                    </Card>
                    <div className="v-query-btn">
                        <Button type="primary" loading={isLoading} disabled={isLoading} onClick={this.handleGetCorrelationScatterData.bind(this)}>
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
                        <Card title={lang.scatter} extra={<a href={exportUrl}>{lang.export}</a>}>
                            <CorrelationScatterChart data={metricSet} animation={false} />
                        </Card>
                        <PointsCorrelationTable lang={lang} correlations={correlations} metricSet={metricSet} noCheck={true} />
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
        this.getModelDetail();
    }

    componentDidUpdate(nextProps) {
        const { partId } = this.props.params;
        const nextParams = nextProps.params || {};
        if (partId != nextParams.partId) {
            this.setState({
                firstDimensionIds: '',
                secondDimensionIds: '',
                metricSet: null,
                correlations: null,
            });
            this.getModelDetail();
        }
    }

    componentWillUnmount() {
        this.isMountedFlag = false;
    }

    getSamplesSettingFormData(values) {
        this.setState({
            sampleSet: values,
        });
        webtop.setLocalStorageItem('sampleSetting', JSON.stringify(values));
    }

    getFirstDimensionIds(value) {
        this.setState({
            firstDimensionIds: value,
        });
    }

    getSecondDimensionIds(value) {
        this.setState({
            secondDimensionIds: value,
        });
    }

    getModelDetail() {
        const { partId } = this.props.params;
        partId && reduxUtility.getModelDetailsByModelId(partId, this.props);
    }

    handleGetCorrelationScatterData() {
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
        const { sampleSet, firstDimensionIds, secondDimensionIds } = this.state;
        const { limit, timeFrom, timeTo, codes } = sampleSet || {};
        const dimensionIds = [];
        if (!firstDimensionIds || !secondDimensionIds) {
            const { lang } = this.props;
            message.error(lang.noPointSelect);
            return null;
        }
        dimensionIds.push(parseInt(firstDimensionIds, 10));
        dimensionIds.push(parseInt(secondDimensionIds, 10));
        return {
            limit: limit && parseInt(limit, 10),
            timeFrom: timeFrom,
            timeTo: timeTo,
            codes: codes,
            includeMetricSet: true,
            dimensionIds: dimensionIds,
            regionId: regionId && parseInt(regionId, 10),
            modelId: partId && parseInt(partId, 10),
        };
    }

    correlationMatrixDataRequest(options) {
        correlationApi
            .getCorrelationMatrixData(options)
            .then(({ response, body }) => {
                if (this.isMountedFlag) {
                    this.setState({
                        metricSet: body.metricSet,
                        correlations: body.correlations,
                        isLoading: false,
                    });
                }
            })
            .catch((err) => {
                if (this.isMountedFlag) {
                    this.setState({
                        metricSet: null,
                        correlations: null,
                        isLoading: false,
                    });
                    this.props.setError(err);
                }
            });
    }
}

CorrelationScatterPage.contextTypes = {
    router: PropTypes.object.isRequired,
};

export default reduxUtility.connectComponent({
    component: CorrelationScatterPage,
    stateProps: ['appState', 'lang', 'parts'],
    actionProps: ['setError', 'getModelDetailRequest'],
});
