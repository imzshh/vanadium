/**
 * Created by Administrator on 2016-7-6.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import {Button,Row,Col,Card,message} from 'antd';

import PointsSelect from '../components/PointsSelect';
import SamplesSettingCard from '../components/SamplesSettingCard';

import * as correlationApi from '../apis/correlationApi';

class CorrelationScatterPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            firstDimensionIds: [],
            secondDimensionIds: [],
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
        const {regionId,partId} = this.props.params;
        const {data} = this.state;
        return (
            <div className='v-chart-container'>
                <div className='v-left-form' >
                    <SamplesSettingCard data={data} onChange={this.getSamplesSettingFormData.bind(this)}></SamplesSettingCard>
                    <Card title={lang.firstPointSelect}>
                        <PointsSelect partId={partId} width='100%' regionId={regionId} onSelected={this.getFirstDimensionIds.bind(this)}></PointsSelect>
                    </Card>
                    <Card title={lang.secondPointSelect}>
                        <PointsSelect partId={partId} width='100%' regionId={regionId} onSelected={this.getSecondDimensionIds.bind(this)}></PointsSelect>
                    </Card>
                    <div className='v-btn'>
                        <Button style={{marginLeft:'10px',marginTop:'1em'}} type="primary" onClick={this.handleGetCorrelationScatterData.bind(this)}>{lang.query}</Button>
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
        //let dimensionIds = webtop.getLocalStorageItem('correlationScatterPage');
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

    componentWillUpdate(nextProps,nextState){
        const isUpdate = nextProps.params.partId != this.props.params.partId ||
            nextProps.params.regionId != this.props.params.regionId;
        if(isUpdate){

        }
    }

    handleGetCorrelationScatterData(options){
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

    getFirstDimensionIds(value){
        console.log('value',value);
        //webtop.setLocalStorageItem('correlationScatterPage',value);
        this.setState({
            dimensionIds: value
        });
    }

    getSecondDimensionIds(value){
        console.log('value',value);
        //webtop.setLocalStorageItem('correlationScatterPage',value);
        this.setState({
            dimensionIds: value
        });
    }
}

export default reduxUtility.connectComponent({
    component: CorrelationScatterPage,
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