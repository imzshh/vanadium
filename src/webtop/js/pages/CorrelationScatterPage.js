/**
 * Created by Administrator on 2016-7-6.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import {Button,Row,Col,Card,message} from 'antd';

import PointsSelect from '../components/PointsSelect';
import SamplesSettingCard from '../components/SamplesSettingCard';
import CorrelationScatterChart from '../components/CorrelationScatterChart';
import PointsCorrelationTable from '../components/PointsCorrelationTable';

import * as correlationApi from '../apis/correlationApi';

class CorrelationScatterPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            firstDimensionIds: '',
            secondDimensionIds: '',
            data: {
                timeFrom: undefined,
                timeTo: undefined,
                codes: '',
                limit: 50
            },
            metricSet: null,
            correlations: null
        }
    }

    render(){

        const {lang} = this.props;
        const {regionId,partId} = this.props.params;
        const {data,metricSet,correlations,firstDimensionIds,secondDimensionIds} = this.state;
        return (
            <div className='v-chart-container'>
                <div className='v-left-form' >
                    <SamplesSettingCard data={data} onChange={this.getSamplesSettingFormData.bind(this)}></SamplesSettingCard>
                    <Card title={lang.firstPointSelect}>
                        <PointsSelect partId={partId} width='100%' regionId={regionId} value={firstDimensionIds} onSelected={this.getFirstDimensionIds.bind(this)}></PointsSelect>
                    </Card>
                    <Card title={lang.secondPointSelect}>
                        <PointsSelect partId={partId} width='100%' regionId={regionId} value={secondDimensionIds} onSelected={this.getSecondDimensionIds.bind(this)}></PointsSelect>
                    </Card>
                    <div className='v-btn'>
                        <Button style={{marginLeft:'10px',marginTop:'1em'}} type="primary" onClick={this.handleQueryCorrelationScatterData.bind(this)}>{lang.query}</Button>
                    </div>
                </div>
                <div className='v-right-chart-top-tools'>
                    <div className='v-export-btn'>
                        <Button >{lang.export}</Button>
                    </div>
                </div>
                <div className='v-right-chart-content'>
                    <Card title={lang.scatter}>
                        <CorrelationScatterChart data={metricSet} animation={false}></CorrelationScatterChart>
                    </Card>
                    <PointsCorrelationTable lang={lang} correlations={correlations} metricSet={metricSet}></PointsCorrelationTable>
                </div>
            </div>
        )
    }

    componentWillMount(){
        let data = webtop.getLocalStorageItem('sampleSetting');
        let dimensionIds = webtop.getLocalStorageItem('correlationScatterPage');
        if(data){
            data = webtop.jsonParse(data);
            this.setState({
                data: data
            });
        }
        if(dimensionIds){
            dimensionIds = webtop.jsonParse(dimensionIds);
            this.setState({
                firstDimensionIds: dimensionIds.firstDimensionIds,
                secondDimensionIds: dimensionIds.secondDimensionIds
            });
            this.handleGetCorrelationScatterData(data,dimensionIds.firstDimensionIds,dimensionIds.secondDimensionIds);
        }
    }

    componentWillUpdate(nextProps,nextState){
        const isUpdate = nextProps.params.partId != this.props.params.partId ||
            nextProps.params.regionId != this.props.params.regionId;
        if(isUpdate){
            this.setState({
                firstDimensionIds: '',
                secondDimensionIds: ''
            });
        }
    }

    handleQueryCorrelationScatterData(){
        const {data,firstDimensionIds,secondDimensionIds} = this.state;
        this.handleGetCorrelationScatterData(data,firstDimensionIds,secondDimensionIds);
    }

    handleGetCorrelationScatterData(data,firstDimensionIds,secondDimensionIds){
        const {partId,regionId} = this.props.params;
        if(!firstDimensionIds || !secondDimensionIds){
            const {lang} = this.props;
            message.error(lang.noPointSelect);
            return null;
        }
        let options = {
            limit: data.limit,
            timeFrom: data.timeFrom,
            timeTo: data.timeTo,
            codes: data.codes,
            dimensionIds: [firstDimensionIds,secondDimensionIds]
        };
        if(regionId && !isNaN(parseInt(regionId))){
            options.regionId = regionId;
        }else if(partId && !isNaN(parseInt(partId)) && !regionId){
            options.modelId = partId;
        }
        correlationApi.getCorrelationMatrixData(options).then(({response, body}) => {
            this.setState({
                metricSet: body.metricSet,
                correlations: body.correlations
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
        const {secondDimensionIds} = this.state;
        const data = {
            firstDimensionIds: value,
            secondDimensionIds: secondDimensionIds
        };
        webtop.setLocalStorageItem('correlationScatterPage',JSON.stringify(data));
        this.setState({
            firstDimensionIds: value
        });
    }

    getSecondDimensionIds(value){
        const {firstDimensionIds} = this.state;
        const data = {
            firstDimensionIds: firstDimensionIds,
            secondDimensionIds: value
        };
        webtop.setLocalStorageItem('correlationScatterPage',JSON.stringify(data));
        this.setState({
            secondDimensionIds: value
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