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
import CorrelationTrendChart from '../components/CorrelationTrendChart';
import CorrelationScatterChart from '../components/CorrelationScatterChart';

import * as metricSetApi from '../apis/metricSetApi';
import * as correlationApi from '../apis/correlationApi';

class CorrelationMatrixPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            dimensionIds: [],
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
        const {data,metricSet,dimensionIds,chartType,searchValue,isShowEmpty,correlations} = this.state;
        const {partId,regionId} = this.props.params;
        let model = this.getModel(),disabled = false,chartHtml=undefined;
        if(chartType == 'scatter'){
            disabled = true;
        }
        let pointIds = [];
        if(dimensionIds){
            pointIds = dimensionIds;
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
        if(chartType == 'scatter'){
            chartHtml = <CorrelationScatterChart data={metricSet} animation={false} dimensionIds={dimensionIds}></CorrelationScatterChart>;
        }
        else{
            chartHtml = <CorrelationTrendChart data={metricSet} animation={false} isShowEmpty={isShowEmpty}></CorrelationTrendChart>;
        }
        
        const exportUrl =`/export/CorrelationMatrixExport`;
        const exportData = this.getExportData();
        const exportForm = <form className="excelExportForm" action={exportUrl} method="Post">
                            <input type="hidden" name="exportDataPost" value={exportData} />
                            <Button className="exportDataButton" type="ghost" htmlType="submit">{lang.export}</Button>               
                        </form>
        console.log("dimensionIds:"+dimensionIds);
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
                        {chartHtml}
                    </Card>
                    <ul className='v-point-search-ul'>
                    <li>{lang.monitoring}：</li>
                        <li><Input value={searchValue} onChange={this.handleSearchValueChange.bind(this)}/></li>
                        <li><Button onClick={this.handleQueryPoint.bind(this)}>{lang.ok}</Button></li>
                    </ul>
                    <PointsCorrelationTable model={model} lang={lang} selectedKeys={dimensionIds} correlations={correlations} metricSet={metricSet}
                                            pageSize={50} chartType={chartType} onChange={this.getDimensionIds.bind(this)}></PointsCorrelationTable>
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
            if(typeof(dimensionId) == 'string'){
                let id = (dimensionId.split('_'))[1];
                let name = (dimensionId.split('_'))[0];
                if(name == 'dimension'){
                    pointIds.push(parseInt(id,10));
                }
            }
        });
        this.setState({isLoading : true});
        let options = {
            limit: data.limit,
            timeFrom: data.timeFrom,
            timeTo: data.timeTo,
            codes: data.codes,
            includeMetricSet: false,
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
        const {data} = this.state;
        let pointIds = [];
        if(keys){
            keys.forEach(dimensionId => {
                if(typeof(dimensionId) != 'string'){
                    pointIds.push(dimensionId);
                }
            });
        }
        this.listMetricsRequest(pointIds,data);
    }

    listMetricsRequest(pointIds,data){
        let options = {
            limit: data.limit,
            timeFrom: data.timeFrom,
            timeTo: data.timeTo,
            codes: data.codes,
            includeMetricSet: false,
            dimensionIds: pointIds,
            diligentMode : true
        };
        metricSetApi.getMetricSet(options).then(({request,body}) => {
            if(this.isMountedFlag){
                this.setState({
                    metricSet: body.metricSet,
                });
            }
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
                if(typeof(dimensionId) == 'string'){
                    let id = (dimensionId.split('_'))[1];
                    let name = (dimensionId.split('_'))[0];
                    if(name == 'dimension'){
                        pointIds.push(parseInt(id,10));
                    }
                }
            });
        }
        let exportData = JSON.stringify({
            "ModelId" : parseInt(partId,10),
            "Codes" : data.codes,
            "Limit" : data.limit,
            "TimeFrom" : data.timeFrom,
            "TimeTo" : data.tomeTo,
            "dimensionIds" : pointIds,
            "regionId" : parseInt(regionId,10),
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