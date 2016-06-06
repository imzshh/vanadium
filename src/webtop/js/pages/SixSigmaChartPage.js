/**
 * Created by Administrator on 2016/6/6 0006.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Row,Col,Card,message} from 'antd';
import SixSigmaChart from '../components/SixSigmaChart';

class SixSigmaChartPage extends Component {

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