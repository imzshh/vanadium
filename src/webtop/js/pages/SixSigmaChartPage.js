/**
 * Created by Administrator on 2016/6/6 0006.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Row,Col,Card,message} from 'antd';
import SixSigmaChart from '../components/SixSigmaChart';

import * as sixSigmaApi from '../apis/sixSigmaApi';

class SixSigmaChartPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            formData: {
                timeFrom: '',
                timeTo: ''
            }
        }
    }

    render(){

        let {lang} = this.props;
        let model = this.getModel(this.props);
        let features = [];
        if(model){
            features = model.get("features");
        }
        console.log(features);
        return (
            <div>
                <Row type="flex" justify="start">
                    <Col span="8">

                    </Col>
                    <Col span="14">
                        <SixSigmaChart />
                    </Col>
                </Row>
            </div>
        )
    }

    componentWillReceiveProps(nextProps){
        let modelId = reduxUtility.getModelId(nextProps);
        if(!modelId){
            return;
        }
        const {models} = nextProps;
        let model = models.getById(modelId);
        let features = model.get('features');
        if(!features){
            this.props.getModelDetailRequest({modelId});
        }
        this.getSixSigmasData();
    }

    getModel(nextProps){
        let modelId = reduxUtility.getModelId(nextProps);
        if(!modelId){
            return;
        }
        const {models} = nextProps;
        let model = models.getById(modelId);
        return model;
    }

    getSixSigmasData(){
        let options = {
            timeFrom: '',
            timeTo: '',
            modelId:1,
            //regionId:1,
            //dimensionCodes:'',
            statisticPeriodType:''
        };
        sixSigmaApi.getSixSigmasData(options).then(({response,body}) => {
            console.log(body.series);
        }).catch(err => {
            this.props.setError(err);
        });
    }
}

export default reduxUtility.connectComponent({
    component: SixSigmaChartPage,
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