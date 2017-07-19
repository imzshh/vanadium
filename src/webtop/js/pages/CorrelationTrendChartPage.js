/**
 * Created by Administrator on 2016-7-6.
 */
import React, {Component} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';

import FeaturesMultipleTree from '../components/FeaturesMultipleTree';
import SamplesSettingCard from '../components/SamplesSettingCard';
import CorrelationTrendChart from '../components/CorrelationTrendChart';
import PointsCorrelationTable from '../components/PointsCorrelationTable';
import LoadingControl from 'LoadingControl';

import * as correlationApi from '../apis/correlationApi';

import {Button, Card, Checkbox, message} from 'antd';

class CorrelationTrendChartPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            dimensionIds: null,
            sampleSet: {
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
        const {regionId,partId} = this.props.params;
        const {sampleSet, dimensionIds, metricSet, correlations, isShowEmpty, isLoading} = this.state;

        const pointIds = dimensionIds || [];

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
                    <SamplesSettingCard data={sampleSet} onChange={this.getSamplesSettingFormData.bind(this)}/>
                    <Card title={lang.pointSelect}>
                        <FeaturesMultipleTree style={treeStyle} multiple={true} regionId={regionId} current={pointIds}
                                              partId={partId} onPointIdChange={this.getDimensionIds.bind(this)}/>
                    </Card>
                    <div className='v-btn'>
                        <div className="v-query-btn">
                            <Button type="primary" loading={isLoading} disabled={isLoading} onClick={this.handleGetCorrelationTrendChartData.bind(this)}>{lang.query}</Button>
                        </div>
                    </div>
                </div>
                {
                    isLoading ? <div className='v-right-chart'>
                        <LoadingControl isLoading={isLoading}/>
                    </div>
                        :
                    <div className='v-right-chart'>
                        <Card title={cardTitleHtml} extra={cardButtonHtml}>
                            <CorrelationTrendChart chartData={metricSet} animation={false} chartSet={{isShowEmpty}} style={{height: 'calc(100vh - 600px)'}}/>
                        </Card>
                        <PointsCorrelationTable lang={lang} correlations={correlations} metricSet={metricSet} noCheck={true}/>
                    </div>
                }
            </div>
        )
    }

    componentWillMount(){
        let data = webtop.getLocalStorageItem('sampleSetting');
        if(data){
            data = webtop.jsonParse(data);
            this.setState({
                sampleSet: data
            });
        }
    }

    componentDidMount(){
        this.isMountedFlag = true;
    }

    componentWillReceiveProps(nextProps) {
        const {partId,regionId} = nextProps.params;
        const isUpdate = partId != this.props.params.partId ||
                regionId != this.props.params.regionId;
        if(isUpdate){
            this.setState({
                dimensionIds: null
            });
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

    getSamplesSettingFormData(values){
        this.setState({
            sampleSet: values
        });
        webtop.setLocalStorageItem('sampleSetting',JSON.stringify(values));
    }

    getDimensionIds(value){
        this.setState({
            dimensionIds: value
        });
    }

    handleGetCorrelationTrendChartData(){
        if (this.state.isLoading) {
            return false;
        }
        const options = this.setCorrelationMatrixDataRequestParams();
        options && this.setState({
            isLoading : true
        },() => {
            this.correlationMatrixDataRequest(options);
        });
    }

    setCorrelationMatrixDataRequestParams(){
        const {partId,regionId} = this.props.params;
        const {dimensionIds,sampleSet} = this.state;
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
                pointIds.push(parseInt(id,10));
            }
        });

        const {limit, timeFrom, timeTo, codes} = sampleSet || {};
        return {
            limit: limit,
            timeFrom: timeFrom,
            timeTo: timeTo,
            codes: codes,
            includeMetricSet: true,
            dimensionIds: pointIds,
            diligentMode : false,
            regionId: regionId,
            modelId: parseInt(partId,10)
        };
    }

    correlationMatrixDataRequest(options){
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
                this.props.setError(err);
            }
        });
    }
}

export default reduxUtility.connectComponent({
    component: CorrelationTrendChartPage,
    stateProps: [
        'lang',
    ],
    actionProps: [
        'setError'
    ]
});