/**
 * Created by Administrator on 2016-7-6.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import {Button,Card,Radio,message} from 'antd';

const RadioGroup = Radio.Group;

import SamplesSettingCard from '../components/SamplesSettingCard';

import * as correlationApi from '../apis/correlationApi';

class CorrelationMatrixPage extends Component {

    constructor(props){
        super(props);
        this.state = {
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
        const {data} = this.state;

        return (
            <div className='v-chart-container'>
                <div className='v-left-form' >
                    <SamplesSettingCard data={data} onChange={this.getSamplesSettingFormData.bind(this)}></SamplesSettingCard>
                    <Card>

                    </Card>
                    <div className='v-btn'>
                        <Button style={{marginLeft:'10px',marginTop:'1em'}} type="primary" onClick={this.handleGetCorrelationMatrixData.bind(this)}>{lang.query}</Button>
                    </div>
                </div>
                <div className='v-right-chart-top-tools'>
                    <RadioGroup value='bar'>
                        <Radio key="bar" value='bar'>{lang.tendencyChart}</Radio>
                        <Radio key="line" value='line'>{lang.scatter}</Radio>
                    </RadioGroup>
                    <div className='v-export-btn'>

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
        if(data){
            data = webtop.jsonParse(data);
            this.setState({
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

    handleGetCorrelationMatrixData(options){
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
}

export default reduxUtility.connectComponent({
    component: CorrelationMatrixPage,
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