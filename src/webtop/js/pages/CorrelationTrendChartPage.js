/**
 * Created by Administrator on 2016-7-6.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import {Button,Card,message} from 'antd';

import FeaturesMultipleTree from '../components/FeaturesMultipleTree';
import SamplesSettingCard from '../components/SamplesSettingCard';

import * as correlationApi from '../apis/correlationApi';

class CorrelationTrendChartPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            dimensionIds: [],
            data: {
                timeFrom: undefined,
                timeTo: undefined,
                codes: '',
                limit: 50
            }
        }
    }

    render(){

        const {lang} = this.props;
        const {regionId} = this.props.params;
        const {data,dimensionIds} = this.state;
        let model = this.getModel();
        return (
            <div className='v-chart-container'>
                <div className='v-left-form' >
                    <SamplesSettingCard data={data} onChange={this.getSamplesSettingFormData.bind(this)}></SamplesSettingCard>
                    <Card title={lang.pointSelect}>
                        <FeaturesMultipleTree height='500px' multiple={true} lang={lang} regionId={regionId} model={model} current={dimensionIds} onPointIdChange={this.getDimensionIds.bind(this)}></FeaturesMultipleTree>
                    </Card>
                    <div className='v-btn'>
                        <Button style={{marginLeft:'10px',marginTop:'1em'}} type="primary" onClick={this.handleGetCorrelationTrendChartData.bind(this)}>{lang.query}</Button>
                    </div>
                </div>
                <div className='v-right-chart-top-tools'>
                    <div className='v-export-btn'>
                        <Button >{lang.export}</Button>
                    </div>
                </div>
                <div className='v-right-chart-content'>
                    <Card></Card>
                </div>
            </div>
        )
    }

    componentWillMount(){
        let data = webtop.getLocalStorageItem('sampleSetting');
        //let dimensionIds = webtop.getLocalStorageItem('correlationTrendChartPage');
        if(data){
            data = webtop.jsonParse(data);
            this.setState({
                //dimensionIds: dimensionIds,
                data: data
            });
        }
    }

    componentDidMount(){

    }

    componentWillReceiveProps(nextProps) {
        const {partId} = nextProps.params;
        const {models} = nextProps;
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
        const isUpdate = nextProps.params.partId != this.props.params.partId ||
            nextProps.params.regionId != this.props.params.regionId ||
            nextState.dimensionId != this.state.dimensionId;
        if(isUpdate){

        }
    }

    handleGetCorrelationTrendChartData(options){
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
        console.log('value',value);
        //webtop.setLocalStorageItem('correlationTrendChartPage',value);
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