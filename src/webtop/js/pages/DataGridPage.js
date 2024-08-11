/**
 * Created by benyue.liu on 2016/5/9.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';

import DataGridTable from '../components/DataGridTable';
import FeaturesMultipleTree from '../components/FeaturesMultipleTree';
import LoadingControl from 'LoadingControl';
import SamplesSettingCard from '../components/SamplesSettingCard';
import { Button, Card, message } from 'antd';

import { getMetricSet } from '../apis/metricSetApi';

class DataGridPage extends Component {
    constructor(props) {
        super(props);
        let sampleParams = webtop.getLocalStorageItem('dataGridSampleSetting');
        const { timeFrom, timeTo, codes, limit } = (sampleParams && webtop.jsonParse(sampleParams)) || {};
        this.state = {
            sampleFormData: {
                timeFrom: timeFrom,
                timeTo: timeTo,
                codes: codes || '',
                limit: limit || 50,
            },
            cycles: [],
            dimensions: null,
            dimensionIds: [],
            sampleVisible: false,
            metrics: [],
            isLoading: false,
        };
    }

    render() {
        const { lang } = this.props;
        const { partId, regionId } = this.props.params;
        const { cycles, dimensions, metrics, sampleFormData, dimensionIds, isLoading } = this.state;

        const treeStyle = {
            minHeight: 'calc(100vh - 460px)',
            maxHeight: 'calc(100vh - 400px)',
            overflow: 'auto',
        };

        let exportUrl = `/export/metricSet?modelId=${partId}`;
        if (dimensionIds.length) {
            exportUrl += `&dimensionIds=${dimensionIds}`;
        }
        exportUrl += `&timeFrom=${sampleFormData.timeFrom}&timeTo=${this.state.sampleFormData.timeTo}&limit=${sampleFormData.limit}&codes=${sampleFormData.codes}`;

        return (
            <div className="v-normal-container">
                <div className="v-part-form-container">
                    <SamplesSettingCard data={sampleFormData} onChange={this.getSamplesSettingFormData.bind(this)} />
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
                        <Button type="primary" loading={isLoading} disabled={isLoading} onClick={this.getGridData.bind(this)}>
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
                        <div className="v-export-link">
                            <a onClick={this.__exportLinkClick.bind(this)} href="javascript:;">
                                {lang.export}
                            </a>
                        </div>
                        <form ref="dataGridExportForm" method="POST" target="_blank" action="/export/metricSet">
                            <input type="hidden" name="modelId" value={partId} />
                            <input type="hidden" name="dimensionIds" value={'' + dimensionIds} />
                            <input type="hidden" name="timeFrom" value={'' + sampleFormData.timeFrom} />
                            <input type="hidden" name="timeTo" value={'' + sampleFormData.timeTo} />
                            <input type="hidden" name="limit" value={sampleFormData.limit} />
                            <input type="hidden" name="codes" value={'' + sampleFormData.codes} />
                        </form>
                        <iframe name="dataGridExportIFrame" width="0" height="0" frameborder="0"></iframe>
                        <DataGridTable
                            cycles={cycles}
                            dimensions={dimensions}
                            metrics={metrics}
                            dimensionIds={dimensionIds}
                            onChange={this.getGridData.bind(this)}
                        />
                    </div>
                )}
            </div>
        );
    }

    componentDidMount() {
        this.isMountedFlag = true;
        this.getGridData();
    }

    componentDidUpdate(nextProps) {
        const isUpdate = nextProps.params.partId != this.props.params.partId || nextProps.params.regionId != this.props.params.regionId;
        if (isUpdate) {
            this.getGridData();
        }
    }

    componentWillUnmount() {
        this.isMountedFlag = false;
    }

    getDimensionIds(values) {
        this.setState({
            dimensionIds: values,
        });
    }

    __exportLinkClick() {
        this.refs.dataGridExportForm.submit();
    }

    getSamplesSettingFormData(values) {
        this.setState({
            sampleFormData: values,
        });
        webtop.setLocalStorageItem('dataGridSampleSetting', JSON.stringify(values));
    }

    getGridData() {
        if (this.state.isLoading) {
            return;
        }
        const options = this.setMetricSetRequestParams();
        options &&
            this.setState(
                {
                    isLoading: true,
                },
                () => {
                    this.getMetricSetRequest(options);
                },
            );
    }

    setMetricSetRequestParams() {
        const { partId } = this.props.params;
        if (!partId) {
            const { lang } = this.props;
            message.error(lang.noSelectedPart);
            return null;
        }
        const { sampleFormData } = this.state;
        const { timeFrom, timeTo, codes, limit } = sampleFormData || {};
        return {
            timeFrom: timeFrom,
            timeTo: timeTo,
            modelId: partId,
            codes: codes,
            limit: limit,
            includeDimensionStatistic: false,
        };
    }

    getMetricSetRequest(options) {
        getMetricSet(options)
            .then(({ response, body }) => {
                let result = body.metricSet;
                if (this.isMountedFlag) {
                    this.setState({
                        cycles: result.cycles,
                        dimensions: result.dimensions,
                        metrics: result.metrics,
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
    component: DataGridPage,
    stateProps: ['lang'],
    actionProps: ['setError'],
});
