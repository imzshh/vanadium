/**
 * Created by Administrator on 2016-7-6.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import {Button,Card,Checkbox,message} from 'antd';

import FeaturesMultipleTree from '../components/FeaturesMultipleTree';
import SamplesSettingCard from '../components/SamplesSettingCard';
import CorrelationTrendChart from '../components/CorrelationTrendChart';
import PointsCorrelationTable from '../components/PointsCorrelationTable';

import * as correlationApi from '../apis/correlationApi';

class CorrelationTrendChartPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            dimensionIds: null,
            data: {
                timeFrom: undefined,
                timeTo: undefined,
                codes: '',
                limit: 50
            },
            metricSet: null,
            isShowEmpty: true,
            correlations: null
        }
    }

    render(){

        const {lang} = this.props;
        const {regionId} = this.props.params;
        const {data,dimensionIds,metricSet,correlations,isShowEmpty} = this.state;
        let pointIds = [];
        if(dimensionIds){
            pointIds = dimensionIds;
        }
        let model = this.getModel();
        return (
            <div className='v-chart-container'>
                <div className='v-left-form' >
                    <SamplesSettingCard data={data} onChange={this.getSamplesSettingFormData.bind(this)}></SamplesSettingCard>
                    <Card title={lang.pointSelect}>
                        <FeaturesMultipleTree height='500px' multiple={true} lang={lang} regionId={regionId} model={model} current={pointIds}
                                              onPointIdChange={this.getDimensionIds.bind(this)}></FeaturesMultipleTree>
                    </Card>
                    <div className='v-btn'>
                        <Button style={{marginLeft:'10px',marginTop:'1em'}} type="primary" onClick={this.handleQueryCorrelationTrendChartData.bind(this)}>{lang.query}</Button>
                    </div>
                </div>
                <div className='v-right-chart-top-tools'>
                    <Checkbox checked={isShowEmpty} onChange={this.handleIsShowNullValueChange.bind(this)}>{lang.isShowNullValue}</Checkbox>
                    <div className='v-export-btn'>
                        <Button >{lang.export}</Button>
                    </div>
                </div>
                <div className='v-right-chart-content'>
                    <Card title={lang.tendencyChart}>
                        <CorrelationTrendChart data={metricSet} animation={false} isShowEmpty={isShowEmpty}></CorrelationTrendChart>
                    </Card>
                    <PointsCorrelationTable lang={lang} correlations={correlations} metricSet={metricSet}></PointsCorrelationTable>
                </div>
            </div>
        )
    }

    componentWillMount(){
        let data = webtop.getLocalStorageItem('sampleSetting');
        let dimensionIds = webtop.getLocalStorageItem('correlationTrendChartPage');
        if(data){
            data = webtop.jsonParse(data);
            this.setState({
                data: data
            });
        }
        if(dimensionIds){
            dimensionIds = webtop.jsonParse(dimensionIds);
            this.setState({
                dimensionIds: dimensionIds
            });
            this.handleGetCorrelationTrendChartData(dimensionIds,data);
        }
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
        if(partId && !isNaN(parseInt(partId))){
            const model = models.getById(partId);
            if(model){
                const features = model.get('features');
                if(!features){
                    this.props.getModelDetailRequest({modelId:partId});
                }
            }
        }
    }

    getModel(){
        const {partId} = this.props.params;
        if(partId && !isNaN(parseInt(partId))){
            const {models} = this.props;
            const model = models.getById(partId);
            return model;
        }
        return null;
    }

    componentWillUpdate(nextProps,nextState){
        if(nextState.dimensionIds != this.state.dimensionIds){
            this.handleQueryCorrelationTrendChartData();
        }
    }

    handleIsShowNullValueChange(e){
        this.setState({
            isShowEmpty: e.target.checked
        });
    }

    handleQueryCorrelationTrendChartData(){
        const {dimensionIds,data} = this.state;
        this.handleGetCorrelationTrendChartData(dimensionIds,data);
    }

    handleGetCorrelationTrendChartData(dimensionIds,data){
        const {partId,regionId} = this.props.params;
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
                pointIds.push(id);
            }
        });
        let options = {
            limit: data.limit,
            timeFrom: data.timeFrom,
            timeTo: data.timeTo,
            codes: data.codes,
            dimensionIds: pointIds
        };
        if(regionId && !isNaN(parseInt(regionId))){
            options.regionId = regionId;
        }else if(partId && !isNaN(parseInt(partId)) && !regionId){
            options.modelId = partId;
        }
        correlationApi.getCorrelationMatrixData(options).then(({response, body}) => {
            this.setState({
                correlations: body.correlations,
                metricSet: body.metricSet
            });
        });
    }

    getSamplesSettingFormData(values){
        this.setState({
            data: values
        });
        webtop.setLocalStorageItem('sampleSetting',JSON.stringify(values));
    }

    getDimensionIds(value){
        webtop.setLocalStorageItem('correlationTrendChartPage',JSON.stringify(value));
        this.setState({
            dimensionIds: value
        });
    }
}

export default reduxUtility.connectComponent({
    component: CorrelationTrendChartPage,
    stateProps: [
        'appState',
        'lang',
        'regions',
        'features',
        'models'
    ],
    actionProps: [
        'setError',
        'getModelDetailRequest'
    ]
});