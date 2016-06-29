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

class QualificationRatePage extends Component {
    constructor() {
        super();
        this.state = {
            data: {
                queryType: 'sample',
                isTrendSelected: true,
                isSpecSelected: true,
                isRejectSelected: true,
                isOutofRejectSelected: false,
                isUndeterminedSelected: false,
                period: '2',
                periodDate: new Date('2013/3/1'),
                regionDisabled: true,
                showType: 'number'
            },
            sampleFormData: {
                timeFrom: undefined,
                timeTo: undefined,
                codes: '',
                limit: 50
            }
        };
    }

    render() {
        const {lang, regionFeatures, qualificationRate} = this.props;
        const {sampleFormData,data} = this.state;
        let children = [];
        if (regionFeatures) {
            regionFeatures[1].forEach(code=> {
                children.push(<Option key={code}>{code}</Option>);
            });
        }
        return (
            <div className='v-chart-container'>
                <div className='v-left-form'>
                    <SamplesSettingCard data={sampleFormData} onChange={this.getSamplesSettingFormData.bind(this)}></SamplesSettingCard>
                    <ShowFormatterCard data={data} onChange={this.getShowFormatterValue.bind(this)}></ShowFormatterCard>
                    <QueryTypeCard data={data} onChange={this.getQueryTypeValue.bind(this)}></QueryTypeCard>
                    <ProductionTrendCard data={data} onChange={this.getProductionTrendValue.bind(this)}></ProductionTrendCard>
                    <DateCondtionSettingCard data={data} onChange={this.getDateCondtionValue.bind(this)}></DateCondtionSettingCard>
                    <div className='v-btn'>
                        <Button type="primary" onClick={this.handleDataQuery.bind(this)}>{lang.query}</Button>
                        <Button onClick={this.handleExportPdf.bind(this)}>{lang.export}</Button>
                    </div>
                </div>
                <div className='v-right-chart'>
                    <Card>
                        <QualificationRateReportChart qualificationRate={qualificationRate} data={data}></QualificationRateReportChart>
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
                    data: data
                });
            }
        }
    }

    componentDidMount(){
        this.handleDataQuery();
    }

    componentDidUpdate(nextProps,nextState){
        let isUpdate = nextProps.params.partId != this.props.params.partId;
        if(isUpdate){
            this.handleDataQuery();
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

    getShowFormatterValue(e){
        let value = e.target.value;
        let data = this.state.data;
        data.showType = value;
        this.cacheQueryFormData(data);
    }

    getQueryTypeValue(e) {
        let value = e.target.value;
        let data = this.state.data;
        data.queryType = value;
        this.cacheQueryFormData(data);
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
        webtop.setLocalStorageItem('qualificationRatePage',JSON.stringify(data));
    }

    getDateCondtionValue(value) {
        let data = this.state.data;
        data[value.key] = value.value;
        this.cacheQueryFormData(data);
    }

    handleExportPdf() {
        let options = this._handleQuery();
        ExportAction('qualificationRateReport', options);
    }

    _handleQuery() {
        const {partId,regionId} = this.props.params;
        const {sampleFormData,data} = this.state;
        if(!partId || isNaN(parseInt(partId))){
            message.error('请选择相关设备!');
            return;
        }
        if(!sampleFormData || !data){
            return;
        }
        let periodDate = data.periodDate;
        if(periodDate){
            periodDate = new Date(periodDate).toDateString()
        }
        var options = {
            queryType: data.queryType,
            limit: sampleFormData.limit,
            codes: sampleFormData.codes,
            periodDate: periodDate,
            period: data.period,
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
        let options = this._handleQuery();
        this.props.getQualificationRateRequest(options);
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
        'qualificationRate'
    ],
    actionProps: [
        'changeAppState',
        'clearError',
        'listRegionFeaturesRequest',
        'getQualificationRateRequest'
    ]
});