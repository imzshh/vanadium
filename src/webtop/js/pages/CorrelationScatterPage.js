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
            correlations: null,
            isLoading : false
        };
    }

    render(){
        const {lang} = this.props;
        const {regionId,partId} = this.props.params;
        const {data,metricSet,correlations,firstDimensionIds,secondDimensionIds} = this.state;

        const exportUrl =`/export/CorrelationScatterExport?ModelId=${partId}&DimensionId1=${firstDimensionIds}&DimensionId2=${secondDimensionIds}&TimeFrom=${data.timeFrom}
        &TimeTo=${data.tomeTo}&Codes=${data.codes}&Limit=${data.limit}`;
        const cardButtonHtml = <a href={exportUrl}>{lang.export}</a>;
        return (
            <div>
                <div className='v-left-form' >
                    <SamplesSettingCard data={data} onChange={this.getSamplesSettingFormData.bind(this)}></SamplesSettingCard>
                    <Card title={lang.firstPointSelect}>
                        <PointsSelect partId={partId} width='100%' regionId={regionId} value={firstDimensionIds} onSelected={this.getFirstDimensionIds.bind(this)}></PointsSelect>
                    </Card>
                    <Card title={lang.secondPointSelect}>
                        <PointsSelect partId={partId} width='100%' regionId={regionId} value={secondDimensionIds} onSelected={this.getSecondDimensionIds.bind(this)}></PointsSelect>
                    </Card>
                    <div className='v-btn'>
                        <div className="v-query-btn">
                            <Button type="primary" loading={this.state.isLoading} onClick={this.handleQueryCorrelationScatterData.bind(this)}>{lang.query}</Button>
                        </div>
                    </div>
                </div>
                <div className='v-right-chart'>
                    <Card title={lang.scatter} extra={cardButtonHtml}>
                        <CorrelationScatterChart data={metricSet} animation={false}></CorrelationScatterChart>
                    </Card>
                    <PointsCorrelationTable lang={lang} correlations={correlations} metricSet={metricSet}></PointsCorrelationTable>
                </div>
            </div>
        )
    }

    componentWillMount(){
        const {appState} = this.props;
        const isLite = webtop.isLiteApp(appState);
        if(isLite){
            this.context.router.push('/liteInfo');
        }else{
            let data = webtop.getLocalStorageItem('sampleSetting');
            if(data){
                data = webtop.jsonParse(data);
                this.setState({
                    data: data
                });
            }
        }
    }

    componentDidMount(){
        this.isMountedFlag = true;
        const {partId} = this.props.params;
        if(partId){
            this.getModels(this.props,partId);
        }
    }

    componentWillReceiveProps(nextProps){
        const {partId} = nextProps.params;
        if(partId != this.props.params.partId){
            this.getModels(nextProps,partId);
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

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    getModels(nowProps,partId){
        const {parts} = nowProps;
        let model = parts.getById(partId);
        if(model){
            let dimensions = model.get('dimensions');
            if(!dimensions){
                this.props.getModelDetailRequest({modelId:partId});
            }
        }
    }

    handleQueryCorrelationScatterData(){
        const {data,firstDimensionIds,secondDimensionIds} = this.state;
        this.handleGetCorrelationScatterData(data,firstDimensionIds,secondDimensionIds);
    }

    handleGetCorrelationScatterData(data,firstDimensionIds,secondDimensionIds){
        if (this.state.isLoading) {return false;}
        const {partId,regionId} = this.props.params;
        const dimensionIds = [];
        if(!firstDimensionIds || !secondDimensionIds){
            const {lang} = this.props;
            message.error(lang.noPointSelect);
            return null;
        }
        dimensionIds.push(parseInt(firstDimensionIds,10));
        dimensionIds.push(parseInt(secondDimensionIds,10));
        this.setState({isLoading : true});
        let options = {
            limit: data.limit ? parseInt(data.limit,10) : data.limit,
            timeFrom: data.timeFrom,
            timeTo: data.timeTo,
            codes: data.codes,
            includeMetricSet: true,
            dimensionIds: dimensionIds
        };
        if(regionId){
            options.regionId = regionId ? parseInt(regionId,10) : regionId;
        }else if(partId && !regionId){
            options.modelId = partId ? parseInt(partId,10) : partId;
        }
        correlationApi.getCorrelationMatrixData(options).then(({response, body}) => {
            if(this.isMountedFlag){
                this.setState({
                    metricSet: body.metricSet,
                    correlations: body.correlations,
                    isLoading : false
                });
            }
        });
    }

    getSamplesSettingFormData(values){
        this.setState({
            data: values
        });
        webtop.setLocalStorageItem('sampleSetting',JSON.stringify(values));
    }

    getFirstDimensionIds(value){
        this.setState({
            firstDimensionIds: value
        });
    }

    getSecondDimensionIds(value){
        this.setState({
            secondDimensionIds: value
        });
    }
}

CorrelationScatterPage.contextTypes = {
    router: PropTypes.object.isRequired
};

export default reduxUtility.connectComponent({
    component: CorrelationScatterPage,
    stateProps: [
        'appState',
        'lang',
        'regions',
        'dimensions',
        'parts'
    ],
    actionProps: [
        'setError',
        'getModelDetailRequest'
    ]
});