/**
 * Created by Administrator on 2016-7-6.
 */
import React, {Component} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import {Button,Card,message,Spin} from 'antd';

import FeaturesMultipleTree from '../components/FeaturesMultipleTree';
import LoadingControl from "LoadingControl";
import ProductQualityTable from '../components/ProductQualityTable';
import SamplesSettingCard from '../components/SamplesSettingCard';

import * as metricSetApi from '../apis/metricSetApi';

class ProductQualityPage extends Component {

    constructor(props){
        super(props);
        let sampleParams = webtop.getLocalStorageItem('sampleSetting');
        const { timeFrom, timeTo, codes, limit } = sampleParams && webtop.jsonParse(sampleParams) || {};
        this.state = {
            dimensionIds: [],
            sampleParams: {
                timeFrom: timeFrom,
                timeTo: timeTo,
                codes: codes || '',
                limit: limit || 50
            },
            metricSet: null,
            isLoading : false
        };
    }

    render(){
        const { lang, parts } = this.props;
        const { regionId, partId } = this.props.params;
        const { sampleParams, dimensionIds, metricSet, isLoading } = this.state;
        let model = parts && partId && parts.getById(partId);
        let treeStyle = {
            minHeight: 'calc(100vh - 480px)',
            maxHeight: 'calc(100vh - 420px)',
            overflow:'auto'
        };
        let tableStyle = {
            height: 'calc(100vh - 260px)',
            minHeight: 300
        };
        let pointIds = [];
        
        dimensionIds.forEach(dimensionId => {
            if((dimensionId.split('_'))[0] != "region"){
                let pointId = (dimensionId.split('_'))[1];
                pointIds.push(pointId);
            }
        });

        let exportUrl = `/export/measurementGrid?modelId=${partId}`;
        if (pointIds.length) {
            pointIds.forEach(item => {
                exportUrl += `&dimensionIds=${item}`;
            })
        }
        const { timeFrom, timeTo, codes, limit } = sampleParams || {};
        exportUrl += `&timeFrom=${timeFrom}&timeTo=${timeTo}&limit=${limit}&codes=${codes}`;

        return (
            <div className="v-normal-container">
                <div className='v-part-form-container'>
                    <SamplesSettingCard data={sampleParams} onChange={this.getSamplesSettingFormData.bind(this)}/>
                    <Card title={lang.pointSelect}>
                        <FeaturesMultipleTree lang={lang} regionId={regionId} model={model} style={treeStyle}
                                              current={dimensionIds} partId={partId}
                                              onPointIdChange={this.getDimensionIds.bind(this)}/>
                    </Card>
                    <div className="v-query-btn">
                        <Button type="primary" loading={isLoading} disabled={isLoading} onClick={this.handleGetProductQualityData.bind(this)}>{lang.query}</Button>
                    </div>
                </div>
                <div className='v-part-chart-container'>
                    <Card className='productQualityExport'>
                        <div className='v-pull-right'>
                            <a href={exportUrl}>{lang.export}</a>
                        </div>
                     </Card>
                    <div className='v-table-td'>
                        {
                            isLoading ? <LoadingControl isLoading={isLoading} style={{marginTop: 50}}/> :
                                <ProductQualityTable data={metricSet} style={tableStyle}/>
                        }
                    </div>
                </div>
            </div>
        )
    }

    componentDidMount(){
        this.isMountedFlag = true;
    }

    componentWillReceiveProps(nextProps){
        const isUpdate = nextProps.params.partId != this.props.params.partId ||
            nextProps.params.regionId != this.props.params.regionId;
        if(isUpdate){
            this.setState({
                dimensionIds: []
            });
        }
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    handleGetProductQualityData(){
        const { lang } = this.props;
        const { dimensionIds, sampleParams } = this.state;
        if(!dimensionIds || !dimensionIds.length){
            message.error(lang.noPointSelect);
            return;
        }
        let pointIds = [];
        dimensionIds.forEach(dimensionId => {
            if((dimensionId.split('_'))[0] != "region"){
                let pointId = parseInt((dimensionId.split('_'))[1],10);
                if(pointId){
                    pointIds.push(pointId);
                }
            }
        });
        const { timeFrom, timeTo, codes, limit } = sampleParams || {};
        let options = {
            includeDimensionStatistic: true,
            dimensionIds: pointIds,
            timeFrom: timeFrom,
            timeTo: timeTo,
            limit: limit,
            codes: codes
        };
        this.getProductQualityDataRequest(options);
    }

    getProductQualityDataRequest(options){
        if (this.state.isLoading) {
            return false;
        }
        this.setState({
            isLoading : true
        },() => {
            metricSetApi.getMetricSet(options).then(({request,body}) => {
                if(this.isMountedFlag){
                    this.setState({
                        metricSet: body.metricSet,
                        isLoading : false
                    });
                }
            }).catch(err => {
                if(this.isMountedFlag){
                    this.setState({isLoading : false});
                    this.props.setError(err);
                }
            });
        });
    }

    getSamplesSettingFormData(values){
        this.setState({
            sampleParams: values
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
        'lang',
        'parts',
    ],
    actionProps: [
        'setError',
    ]
});