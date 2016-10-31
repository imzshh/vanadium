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
            correlations: null,
            isLoading : false
        };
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
        const cardTitleHtml = <Checkbox checked={isShowEmpty} onChange={this.handleIsShowNullValueChange.bind(this)}>{lang.isShowNullValue}</Checkbox>;   
        const cardButtonHtml = <a>{lang.export}</a>;
        const treeStyle = {
            minHeight: 'calc(100vh - 460px)',
            maxHeight: 'calc(100vh - 400px)',
            overflow:'auto'
        };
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
                            <Button type="primary" loading={this.state.isLoading} onClick={this.handleQuery.bind(this)}>{lang.query}</Button>
                        </div>
                    </div>
                </div>
                <div className='v-right-chart'>
                    <Card title={cardTitleHtml} extra={cardButtonHtml}>
                        <CorrelationTrendChart data={metricSet} animation={false} isShowEmpty={isShowEmpty}></CorrelationTrendChart>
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
        this.getDimensions(this.props);
    }

    componentWillReceiveProps(nextProps) {
        const {partId,regionId} = nextProps.params;
        const isUpdate = partId != this.props.params.partId ||
                regionId != this.props.params.regionId;
        if(isUpdate){
            this.setState({
                dimensionIds: null
            });
            this.getDimensions(nextProps);
        }
    }

    getDimensions(nowProps){
        const {partId} = nowProps.params;
        const {models} = nowProps;
        if(partId){
            const model = models.getById(partId);
            if(model){
                const dimensions = model.get('dimensions');
                if(!dimensions || !dimensions.count()){
                    this.props.getModelDetailRequest({modelId:partId});
                }
            }
        }
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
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

    handleIsShowNullValueChange(e){
        this.setState({
            isShowEmpty: e.target.checked
        });
    }

    handleQuery(){
        this.handleQueryCorrelationTrendChartData(this.props,this.state);
    }

    handleQueryCorrelationTrendChartData(nowProps,nowState){
        const {dimensionIds,data} = nowState;
        this.handleGetCorrelationTrendChartData(dimensionIds,data,nowProps);
    }

    handleGetCorrelationTrendChartData(dimensionIds,data,nowProps){
        if (this.state.isLoading) {return false;}
        const {partId,regionId} = nowProps.params;
        if(!dimensionIds || !dimensionIds.length){
            const {lang} = this.props;
            message.error(lang.noPointSelect);
            return null;
        }
        this.setState({isLoading : true});
        let pointIds = [];
        dimensionIds.forEach(dimensionId => {
            let id = (dimensionId.split('_'))[1];
            let name = (dimensionId.split('_'))[0];
            if(name == 'dimension'){
                pointIds.push(parseInt(id,10));
            }
        });
        let options = {
            limit: data.limit,
            timeFrom: data.timeFrom,
            timeTo: data.timeTo,
            codes: data.codes,
            includeMetricSet: true,
            dimensionIds: pointIds,
            diligentMode : false
        };
        if(regionId){
            options.regionId = regionId;
        }else if(partId && !regionId){
            options.modelId = parseInt(partId,10);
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

    getDimensionIds(value){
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
        'dimensions',
        'models'
    ],
    actionProps: [
        'setError',
        'getModelDetailRequest'
    ]
});