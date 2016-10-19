/**
 * Created by Administrator on 2016-7-6.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import {Button,Card,Radio,Checkbox,Input,Spin,message} from 'antd';

const RadioGroup = Radio.Group;

import SamplesSettingCard from '../components/SamplesSettingCard';
import CorrelationMatrixChart from '../components/CorrelationMatrixChart';
import PointsCorrelationTable from '../components/PointsCorrelationTable';
import FeaturesMultipleTree from '../components/FeaturesMultipleTree';

import * as correlationApi from '../apis/correlationApi';

class CorrelationMatrixPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            dimensionIds: null,
            searchValue: '',
            data: {
                timeFrom: undefined,
                timeTo: undefined,
                codes: '',
                limit: 50
            },
            isShowEmpty: true,
            chartType: 'line',
            metricSet: null,
            correlations: null,
            isLoading : false
        };
    }

    render(){

        const {lang} = this.props;
        const {data,metricSet,dimensionIds,chartType,correlations,searchValue,isShowEmpty} = this.state;
        const {partId,regionId} = this.props.params;
        let model = this.getModel();
        let disabled = false;
        if(chartType == 'scatter'){
            disabled = true;
        }
        let pointIds = [];
        let pointIdsExport = [];
        if(dimensionIds){
            pointIds = dimensionIds;
            dimensionIds.forEach(dimensionId => {
                let id = (dimensionId.split('_'))[1];
                let name = (dimensionId.split('_'))[0];
                if(name == 'dimension'){
                    pointIdsExport.push(id);
                }
            });
        }
        const cardTitleHtml = <div>
            <RadioGroup value={chartType} onChange={this.handleChartTypeChange.bind(this)}>
                <Radio key="line" value='line'>{lang.tendencyChart}</Radio>
                <Radio key="scatter" value='scatter'>{lang.scatter}</Radio>
            </RadioGroup>
            <Checkbox checked={isShowEmpty} disabled={disabled} onChange={this.handleIsShowNullValueChange.bind(this)}>
                {lang.isShowNullValue}</Checkbox>
        </div>;
        const treeStyle = {
            minHeight: 'calc(100vh - 460px)',
            maxHeight: 'calc(100vh - 400px)',
            overflow:'auto'
        };

        const exportUrl =`/export/CorrelationMatrixExport`;
        const exportData = this.getExportData();
        const exportForm = <form className="excelExportForm" action={exportUrl} method="Post">
                            <input type="hidden" name="exportDataPost" value={exportData} />
                            <Button className="exportDataButton" type="ghost" htmlType="submit">{lang.export}</Button>               
                        </form>
        return (
            <div>
                <div className='v-left-form' >
                    <SamplesSettingCard data={data} onChange={this.getSamplesSettingFormData.bind(this)}></SamplesSettingCard>
                    <Card title={lang.pointSelect}>
                        <FeaturesMultipleTree style={treeStyle} multiple={true} lang={lang} regionId={regionId} model={model} current={pointIds}
                                              onPointIdChange={this.getDimensionIds.bind(this)}></FeaturesMultipleTree>
                    </Card>
                    <div className='v-btn'>
                        <div className="v-query-btn">
                            <Button type="primary"  loading={this.state.isLoading} onClick={this.handleQueryCorrelationMatrixData.bind(this)}>{lang.query}</Button>
                        </div>
                    </div>
                </div>
                <div className='v-right-chart'>
                    <Card title={cardTitleHtml} extra={exportForm}>
                        <CorrelationMatrixChart data={metricSet} animation={false} chartType={chartType} isShowEmpty={isShowEmpty}></CorrelationMatrixChart>
                    </Card>
                    <PointsCorrelationTable lang={lang} correlations={correlations} metricSet={metricSet}></PointsCorrelationTable>
                </div>
            </div>
        )
    }

    componentWillMount(){
        let data = webtop.getLocalStorageItem('sampleSetting');
        if(data){
            data = webtop.jsonParse(data);
            this.setState({
                data: data
            });
        }
    }

    componentDidMount(){
        this.isMountedFlag = true;
        const {data} = this.state;
    }   

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    handleIsShowNullValueChange(e){
        this.setState({
            isShowEmpty: e.target.checked
        });
    }

    handleQueryPoint(){

    }

    handleSearchValueChange(e){
        this.setState({
            searchValue: e.target.value
        });
    }

    handleChartTypeChange(e){
        this.setState({
            chartType: e.target.value
        });
    }
    componentWillReceiveProps(nextProps) {
        const {partId,regionId} = nextProps.params;
        const {models} = nextProps;
        const isUpdate = partId != this.props.params.partId ||
                regionId != this.props.params.regionId;
        if(isUpdate){
            this.setState({
                dimensionIds: null
            });
        }
        if(partId){
            const model = models.getById(partId);
            if(model){
                const dimensions = model.get('dimensions');
                if(!dimensions){
                    this.props.getModelDetailRequest({modelId:partId});
                }
            }
        }
    }

    handleQueryCorrelationMatrixData(){
        const {data,dimensionIds} = this.state;
        this.handleGetCorrelationMatrixData(data,dimensionIds);
    }

    handleGetCorrelationMatrixData(data,dimensionIds){
        if (this.state.isLoading) {return false;}
        const {partId,regionId} = this.props.params;
        if(!data || !partId){
            return;
        }
        if(!dimensionIds || !dimensionIds.length){
            const {lang} = this.props;
            message.error(lang.noPointSelect);
            return null;
        }
        let pointIds = [];
        dimensionIds.forEach(dimensionId => {
            let id = (dimensionId.split('_'))[1];
            let name = (dimensionId.split('_'))[0];
            if(name == 'dimension'){
                pointIds.push(parseInt(id,10));
            }
        });
        this.setState({isLoading : true});
        let options = {
            limit: data.limit,
            timeFrom: data.timeFrom,
            timeTo: data.timeTo,
            codes: data.codes,
            includeMetricSet: true,
            dimensionIds: pointIds,
            diligentMode : true
        };
        if(regionId){
            options.regionId = regionId;
        }else if(partId && !regionId){
            options.modelId = partId;
        }
        correlationApi.getCorrelationMatrixData(options).then(({response, body}) => {
            if(this.isMountedFlag){
                this.setState({
                    correlations: body.correlations,
                    metricSet: body.metricSet,
                    isLoading : false
                });
            }
        }).catch(err => {
            if(this.isMountedFlag){
                this.setState({
                    isLoading : false
                });
            }
            this.props.setError(err);
        });
    }

    getSamplesSettingFormData(values){
        this.setState({
            data: values
        });
        webtop.setLocalStorageItem('sampleSetting',JSON.stringify(values));
    }

    getDimensionIds(keys){
        this.setState({
            dimensionIds: keys
        });
    }
    getModel(){
        const {partId} = this.props.params;
        if(partId){
            const {models} = this.props;
            const model = models.getById(partId);
            return model;
        }
        return null;
    }
    getExportData(){
         const {data,metricSet,dimensionIds} = this.state;
        const {partId,regionId} = this.props.params;
        let pointIds = [];
        if(dimensionIds){
            dimensionIds.forEach(dimensionId => {
                let id = (dimensionId.split('_'))[1];
                let name = (dimensionId.split('_'))[0];
                if(name == 'dimension'){
                    pointIds.push(id);
                }
            });
        }
        let exportData = JSON.stringify({
            "ModelId" : partId,
            "Codes" : data.codes,
            "Limit" : data.limit,
            "TimeFrom" : data.timeFrom,
            "TimeTo" : data.tomeTo,
            "dimensionIds" : pointIds,
            "regionId" : regionId,
            "diligentMode" : true
        });
        return exportData;
    }
}

export default reduxUtility.connectComponent({
    component: CorrelationMatrixPage,
    stateProps: [
        'appState',
        'lang',
        'regions',
        'dimensions',
        'models'
    ],
    actionProps: [
        'setError',
        'getModelDetailRequest'
    ]
});