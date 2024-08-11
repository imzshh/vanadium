/**
 * Created by jianglei on 2016/4/11.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import { Card, Button, message } from 'antd';

import DateCondtionSettingCard from '../components/DateCondtionSettingCard';
import ProductionTrendCard from '../components/ProductionTrendCard';
import QualificationRateReportChart from '../components/QualificationRateReportChart';
import QueryTypeCard from '../components/QueryTypeCard';
import SamplesSettingCard from '../components/SamplesSettingCard';
import ShowFormatterCard from '../components/ShowFormatterCard';

import ExportAction from '../actions/exportActions';
import * as qualificationApi from '../apis/qualificationRateApi';

class QualificationRatePage extends Component {
    constructor(props) {
        super(props);
        this.state = {
            isLoading: false,
            reportGroupType: 'cycle',
            data: {
                isTrendSelected: true,
                isSpecSelected: true,
                isRejectSelected: true,
                isOutofRejectSelected: false,
                isUndeterminedSelected: false,
                periodDate: new Date(),
                period: '2',
            },
            regionDisabled: true,
            showType: 'percentage',
            sampleFormData: {
                timeFrom: undefined,
                timeTo: undefined,
                codes: '',
                limit: 50,
            },
            qualityStatistics: [],
        };
    }

    render() {
        const { lang } = this.props;
        const { partId, regionId } = this.props.params;
        const { sampleFormData, reportGroupType, data, showType, regionDisabled, qualityStatistics } = this.state;
        let queryTypeData = {
            reportGroupType: reportGroupType,
            regionDisabled: regionDisabled,
        };

        let chartSet = { reportGroupType, showType };
        if (data) {
            chartSet = Object.assign({}, data, { reportGroupType, showType });
        }

        const cardSwitchHtml = <ShowFormatterCard data={showType} onChange={this.getShowFormatterValue.bind(this)} />;

        const exportUrl = `/export/QualificationRateExport?ModelId=${partId}&RegionId=${regionId}&TimeFrom=${sampleFormData.timeFrom}
        &TimeTo=${sampleFormData.timeTo}&Codes=${sampleFormData.codes}&Limit=${sampleFormData.limit}&beginTime=${data.periodDate}
        &reportGroupType=${reportGroupType}&reportDurationType=${data.period}&IsTrendSelected=${data.isTrendSelected}&IsSpecSelected=${data.isSpecSelected}
        &IsRejectSelected=${data.isRejectSelected}&IsOutofRejectSelected=${data.isOutofRejectSelected}&IsUndeterminedSelected=${data.isUndeterminedSelected}`;

        return (
            <div className="v-normal-container">
                <div className="v-part-form-container">
                    <QueryTypeCard data={queryTypeData} onChange={this.getQueryTypeValue.bind(this)} />
                    {reportGroupType == 'period' ? (
                        <DateCondtionSettingCard data={data} onChange={this.getDateCondtionValue.bind(this)} />
                    ) : (
                        <SamplesSettingCard data={sampleFormData} onChange={this.getSamplesSettingFormData.bind(this)} />
                    )}
                    <ProductionTrendCard data={data} onChange={this.getProductionTrendValue.bind(this)} />
                    <div className="v-query-btn">
                        <Button type="primary" loading={this.state.isLoading} onClick={this.handleDataQuery.bind(this)}>
                            {lang.query}
                        </Button>
                    </div>
                </div>
                <div className="v-part-chart-container">
                    <Card title={cardSwitchHtml} extra={<a href={exportUrl}>{lang.export}</a>}>
                        <QualificationRateReportChart animation={false} chartData={qualityStatistics} chartSet={chartSet} />
                    </Card>
                </div>
            </div>
        );
    }

    componentWillMount() {
        let sampleFormData = webtop.getLocalStorageItem('sampleSetting');
        let queryCondition = webtop.getLocalStorageItem('qualificationRatePage');
        if (sampleFormData) {
            this.setState({
                sampleFormData: webtop.jsonParse(sampleFormData),
            });
        }
        if (queryCondition) {
            const { showType, regionDisabled, reportGroupType, data = {} } = webtop.jsonParse(queryCondition) || {};
            this.setState({
                reportGroupType: reportGroupType,
                data: data,
                regionDisabled: regionDisabled,
                showType: showType,
            });
        }
    }

    componentDidMount() {
        this.isMountedFlag = true;
        this.requestQualificationRate();
    }

    componentDidUpdate(nextProps, nextState) {
        const { listRegionFeaturesRequest } = this.props;
        const { partId, regionId } = this.props.params;
        const { data } = this.state;
        const nextParams = nextProps.params || {};
        const isUpdate = nextParams.partId != partId || nextParams.regionId != regionId;

        if (isUpdate) {
            this.requestQualificationRate();
            let type = 'part',
                id = partId;
            if (regionId) {
                type = 'region';
                id = regionId;
                data.regionDisabled = true;
            } else {
                data.regionDisabled = false;
            }
            this.cacheQueryFormData(data);
            regionId && listRegionFeaturesRequest(type, id);
        }
    }

    componentWillUnmount() {
        this.isMountedFlag = false;
    }

    getShowFormatterValue(e) {
        let value = e.target.value;
        let { data, regionDisabled, reportGroupType } = this.state;
        this.setState({
            showType: value,
        });
        let options = {
            data: data,
            reportGroupType: reportGroupType,
            regionDisabled: regionDisabled,
            showType: value,
        };
        webtop.setLocalStorageItem('qualificationRatePage', JSON.stringify(options));
    }

    getQueryTypeValue(e) {
        let value = e.target.value;
        let { data, regionDisabled, showType } = this.state;
        this.setState({
            reportGroupType: value,
        });
        let options = {
            data: data,
            reportGroupType: value,
            regionDisabled: regionDisabled,
            showType: showType,
        };
        webtop.setLocalStorageItem('qualificationRatePage', JSON.stringify(options));
    }

    getProductionTrendValue(value) {
        let data = this.state.data;
        data[value.key] = value.value;
        this.cacheQueryFormData(data);
    }

    cacheQueryFormData(data) {
        this.setState({
            data: data,
        });
        let { reportGroupType, regionDisabled, showType } = this.state;
        let options = {
            data: data,
            reportGroupType: reportGroupType,
            regionDisabled: regionDisabled,
            showType: showType,
        };
        webtop.setLocalStorageItem('qualificationRatePage', JSON.stringify(options));
    }

    getDateCondtionValue(value) {
        let data = this.state.data;
        data[value.key] = value.value;
        this.cacheQueryFormData(data);
    }

    handleExportPdf() {
        const options = this._handleQuery();
        ExportAction('qualificationRateReport', options);
    }

    _handleQuery() {
        const { lang } = this.props;
        const { partId, regionId } = this.props.params;
        const { sampleFormData, data } = this.state;
        const { reportGroupType } = this.state;
        if (!partId) {
            message.error(lang.pleaseSelectRelevantDevice);
            return;
        }
        let periodDate = data.periodDate;
        if (periodDate) {
            periodDate = new Date(periodDate);
        }
        return {
            reportGroupType: reportGroupType,
            limit: sampleFormData.limit,
            codes: sampleFormData.codes,
            beginTime: periodDate,
            reportDurationType: data.period,
            modelId: partId,
            regionId: regionId,
            isTrendSelected: data.isTrendSelected,
            isSpecSelected: data.isSpecSelected,
            isRejectSelected: data.isRejectSelected,
            isOutofRejectSelected: data.isOutofRejectSelected,
            isUndeterminedSelected: data.isUndeterminedSelected,
            timeFrom: sampleFormData.timeFrom,
            timeTo: sampleFormData.timeTo,
        };
    }

    handleDataQuery() {
        this.requestQualificationRate();
    }

    requestQualificationRate() {
        const options = this._handleQuery();
        if (this.state.isLoading) {
            return;
        }
        if (options.reportGroupType == 'period' && !options.beginTime) {
            return;
        }
        this.setState(
            {
                isLoading: true,
            },
            () => {
                qualificationApi
                    .getQualificationRate(options)
                    .then(({ request, body }) => {
                        if (this.isMountedFlag) {
                            this.setState({
                                qualityStatistics: body.qualityStatistics,
                                qualificationRate: [
                                    body.qualificationRateReportBySample,
                                    body.qualificationRateReportByRegion,
                                    body.qualificationRateReportByPeriod,
                                    body.attachedStatisticsReport,
                                    body.errorMessage,
                                ],
                                isLoading: false,
                            });
                        }
                    })
                    .catch((err) => {
                        if (this.isMountedFlag) {
                            this.setState({ isLoading: false });
                        }
                    });
            },
        );
    }

    getSamplesSettingFormData(values) {
        this.setState({
            sampleFormData: values,
        });
        webtop.setLocalStorageItem('sampleSetting', JSON.stringify(values));
    }
}

export default reduxUtility.connectComponent({
    component: QualificationRatePage,
    stateProps: ['appState', 'currentUser', 'error', 'lang'],
    actionProps: ['changeAppState', 'clearError', 'listRegionFeaturesRequest'],
});
