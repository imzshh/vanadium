/**
 * Created by Administrator on 2016-7-6.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import {Button,Card,message} from 'antd';

import FeaturesMultipleTree from '../components/FeaturesMultipleTree';
import SamplesSettingCard from '../components/SamplesSettingCard';
import ProductQualityTable from '../components/ProductQualityTable';

import * as productApi from '../apis/productQualityApi';

class ProductQualityPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            dimensionIds: [],
            data: {
                timeFrom: undefined,
                timeTo: undefined,
                codes: '',
                limit: 50
            },
            metricSet: null
        }
    }

    render(){

        const {lang} = this.props;
        const {regionId} = this.props.params;
        const {data,dimensionIds,metricSet} = this.state;
        let model = this.getModel();
        return (
            <div className='v-chart-container'>
                <div className='v-left-form' >
                    <SamplesSettingCard data={data} onChange={this.getSamplesSettingFormData.bind(this)}></SamplesSettingCard>
                    <Card>
                        <FeaturesMultipleTree lang={lang} regionId={regionId} model={model} current={dimensionIds} onPointIdChange={this.getDimensionIds.bind(this)}></FeaturesMultipleTree>
                    </Card>
                    <div className='v-btn'>
                        <Button style={{marginLeft:'10px',marginTop:'1em'}} type="primary" onClick={this.handleGetProductQualityData.bind(this)}>{lang.query}</Button>
                    </div>
                </div>
                <div className='v-right-chart-top-tools'>
                    <div className='v-export-btn'>
                        <Button >{lang.export}</Button>
                    </div>
                </div>
                <div className='v-right-chart-content'>
                    <Card>
                        <div className='v-cancel-card-padding v-table-td'>
                            <ProductQualityTable data={metricSet}></ProductQualityTable>
                        </div>
                    </Card>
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
            nextProps.params.regionId != this.props.params.regionId;
        if(isUpdate){
            this.setState({
                dimensionIds: []
            });
        }
    }

    handleGetProductQualityData(){
        const {lang} = this.props;
        const {dimensionIds,data} = this.state;
        if(!dimensionIds || !dimensionIds.length){
            message.error(lang.noPointSelect);
            return;
        }
        let pointIds = [];
        dimensionIds.forEach(dimensionId => {
            let pointId = (dimensionId.split('_'))[1];
            pointIds.push(pointId);
        });
        let options = {
            includeDimensionStatistic: true,
            dimensionIds: pointIds,
            timeFrom: data.timeFrom,
            timeTo: data.timeTo,
            limit: data.limit,
            codes: data.codes
        };
        this.getProductQualityDataRequest(options);
    }

    getProductQualityDataRequest(options){
        productApi.listProductQuality(options).then(({request,body}) => {
            this.setState({
                metricSet: body.metricSet
            });
        }).catch(err => {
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
    component: ProductQualityPage,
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