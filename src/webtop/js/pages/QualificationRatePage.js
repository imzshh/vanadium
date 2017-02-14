/**
 * Created by jianglei on 2016/4/11.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import {Card,Button,message} from 'antd';

import DateCondtionSettingCard  from '../components/DateCondtionSettingCard';
import ProductionTrendCard from '../components/ProductionTrendCard';
import QualificationRateReportChart from '../components/QualificationRateReportChart';
import QueryTypeCard from '../components/QueryTypeCard';
import SamplesSettingCard from '../components/SamplesSettingCard';
import ShowFormatterCard from '../components/ShowFormatterCard';

import ExportAction from '../actions/exportActions';
import * as qualificationApi from '../apis/qualificationRateApi';

class QualificationRatePage extends Component {
    constructor() {
        super();
        this.state = {
            isLoading : false,
            reportGroupType: 'cycle',
            data: {
                isTrendSelected: true,
                isSpecSelected: true,
                isRejectSelected: true,
                isOutofRejectSelected: false,
                isUndeterminedSelected: false,
                periodDate: new Date('2013/3/1'),
                period: '2'
            },
            regionDisabled: true,
            showType: 'percentage',
            sampleFormData: {
                timeFrom: undefined,
                timeTo: undefined,
                codes: '',
                limit: 50
            },
            qualityStatistics : []
        };
    }

    render() {
        const {lang, regionFeatures} = this.props;
        const {sampleFormData,reportGroupType,data,showType,regionDisabled, qualityStatistics} = this.state;
        let queryTypeData = {
            reportGroupType: reportGroupType,
            regionDisabled: regionDisabled
        };
        let children = [];
        if (regionFeatures) {
            regionFeatures[1].forEach(code=> {
                children.push(<Option key={code}>{code}</Option>);
            });
        }
        let chartSet = {reportGroupType,showType};
        if(data){
            chartSet = Object.assign({},data,{reportGroupType,showType});
        }
        let cardHtml = <SamplesSettingCard data={sampleFormData} onChange={this.getSamplesSettingFormData.bind(this)}></SamplesSettingCard>;
        if(reportGroupType == 'period'){
            cardHtml = <DateCondtionSettingCard data={data} onChange={this.getDateCondtionValue.bind(this)}></DateCondtionSettingCard>;
        }
        const cardSwitchHtml = <ShowFormatterCard data={showType} onChange={this.getShowFormatterValue.bind(this)}></ShowFormatterCard>;
        let partId = this.props.params["partId"] ? this.props.params["partId"] : 0;
        let regionId = this.props.params["regionId"] ? this.props.params["regionId"] : 0;
        const exportUrl =`/export/QualificationRateExport?ModelId=${partId}&RegionId=${regionId}&TimeFrom=${sampleFormData.timeFrom}
        &TimeTo=${sampleFormData.tomeTo}&Codes=${sampleFormData.codes}&Limit=${sampleFormData.limit}&beginTime=${data.periodDate}
        &reportGroupType=${reportGroupType}&reportDurationType=${data.period}&IsTrendSelected=${data.isTrendSelected}&IsSpecSelected=${data.isSpecSelected}
        &IsRejectSelected=${data.isRejectSelected}&IsOutofRejectSelected=${data.isOutofRejectSelected}&IsUndeterminedSelected=${data.isUndeterminedSelected}`;
        const cardButtonHtml = <a href={exportUrl}>{lang.export}</a>;
        return (
            <div>
                <div className='v-left-form'>
                    <QueryTypeCard data={queryTypeData} onChange={this.getQueryTypeValue.bind(this)}></QueryTypeCard>
                    {cardHtml}
                    <ProductionTrendCard data={data} onChange={this.getProductionTrendValue.bind(this)}></ProductionTrendCard>
                    <div className='v-btn'>
                        <div className="v-query-btn">
                            <Button type="primary" loading={this.state.isLoading} onClick={this.handleDataQuery.bind(this)}>{lang.query}</Button>
                        </div>
                    </div>
                </div>
                <div className='v-right-chart'>
                    <Card title={cardSwitchHtml} extra={cardButtonHtml}>
                        <QualificationRateReportChart animation={false}  chartData={qualityStatistics} chartSet={chartSet}/>
                    </Card>
                </div>
            </div>
        )
    }

    componentWillMount(){
        let sampleFormData = webtop.getLocalStorageItem('sampleSetting');
        let data =  webtop.getLocalStorageItem('qualificationRatePage');
        if(sampleFormData){
            sampleFormData = webtop.jsonParse(sampleFormData);
            data = webtop.jsonParse(data);
            if(sampleFormData){
                this.setState({
                    sampleFormData: sampleFormData
                });
            }
            if(data){
                this.setState({
                    reportGroupType: data.reportGroupType,
                    data: data.data,
                    regionDisabled: data.regionDisabled,
                    showType:data.showType
                });
            }
        }
    }

    componentDidMount(){
        this.isMountedFlag = true;
        let options = this._handleQuery(this.props,this.state);
        this.requestQualificationRate(options);
    }

    componentWillUpdate(nextProps,nextState){
        let isUpdate = nextProps.params.partId != this.props.params.partId ||
            nextProps.params.regionId != this.props.params.regionId;
        if(isUpdate){
            let options = this._handleQuery(nextProps,nextState);
            this.requestQualificationRate(options);
        }
    }

    componentWillReceiveProps(newProps) {
        const {partId,regionId} = newProps.params;
        const data = this.state.data;
        let type = 'part',id = partId;
        if (regionId) {
            type = 'region';
            id = regionId;
            data.regionDisabled = true;
        }else{
            data.regionDisabled = false;
        }
        this.cacheQueryFormData(data);
        if(partId != this.props.params.partId || regionId != this.props.params.regionId){
            this.props.listRegionFeaturesRequest(type, id);
        }
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    getShowFormatterValue(e){
        let value = e.target.value;
        let {data,regionDisabled,reportGroupType} = this.state;
        this.setState({
            showType: value
        });
        let options = {
            data: data,
            reportGroupType: reportGroupType,
            regionDisabled: regionDisabled,
            showType: value
        };
        webtop.setLocalStorageItem('qualificationRatePage',JSON.stringify(options));
    }

    getQueryTypeValue(e) {
        let value = e.target.value;
        let {data,regionDisabled,showType} = this.state;
        this.setState({
            reportGroupType: value
        });
        let options = {
            data: data,
            reportGroupType: value,
            regionDisabled: regionDisabled,
            showType: showType
        };
        webtop.setLocalStorageItem('qualificationRatePage',JSON.stringify(options));
    }

    getProductionTrendValue(value){
        let data = this.state.data;
        data[value.key] = value.value;
        this.cacheQueryFormData(data);
    }

    cacheQueryFormData(data){
        this.setState({
            data: data
        });
        let {reportGroupType,regionDisabled,showType} = this.state;
        let options = {
            data: data,
            reportGroupType: reportGroupType,
            regionDisabled: regionDisabled,
            showType: showType
        };
        webtop.setLocalStorageItem('qualificationRatePage',JSON.stringify(options));
    }

    getDateCondtionValue(value) {
        let data = this.state.data;
        data[value.key] = value.value;
        this.cacheQueryFormData(data);
    }

    handleExportPdf() {
        let options = this._handleQuery(this.props,this.state);
        ExportAction('qualificationRateReport', options);
    }

    _handleQuery(nowProps,nowState) {
        const {partId,regionId} = nowProps.params;
        const {sampleFormData,data} = this.state;
        const {reportGroupType} = nowState;
        if(!partId){
            message.error(nowProps.lang.pleaseSelectRelevantDevice);
            return;
        }
        let periodDate = data.periodDate;
        if(periodDate){
            periodDate = new Date(periodDate)
        }
        var options = {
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
            timeTo: sampleFormData.timeTo
        };
        return options;
    }

    handleDataQuery() {
        let options = this._handleQuery(this.props,this.state);
        this.requestQualificationRate(options);
    }

    requestQualificationRate(options) {
        if (this.state.isLoading) {
            return;
        }
        if(options.reportGroupType == 'period' && !options.beginTime){
            return;
        }
        this.setState({isLoading : true});
        qualificationApi.getQualificationRate(options).then(({request,body}) => {
            if(this.isMountedFlag){
                this.setState({
                    qualityStatistics: body.qualityStatistics,
                    qualificationRate: [body.qualificationRateReportBySample, body.qualificationRateReportByRegion, body.qualificationRateReportByPeriod, body.attachedStatisticsReport, body.errorMessage],
                    isLoading : false
                });
            }
        }).catch(err => {
            if(this.isMountedFlag) {
                this.setState({isLoading: false});
            }
        })
    }

    getSamplesSettingFormData(values){
        this.setState({
            sampleFormData: values
        });
        webtop.setLocalStorageItem('sampleSetting',JSON.stringify(values));
    }
}

export default reduxUtility.connectComponent({
    component: QualificationRatePage,
    stateProps: [
        'appState',
        'currentUser',
        'regionFeatures',
        'error',
        'lang',
    ],
    actionProps: [
        'changeAppState',
        'clearError',
        'listRegionFeaturesRequest',
    ]
});

