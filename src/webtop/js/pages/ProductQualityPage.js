/**
 * Created by Administrator on 2016-7-6.
 */
import React, {Component, PropTypes} from 'react';
import ReactDOM from 'react-dom';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import {Button,Card,message,Spin} from 'antd';

import FeaturesMultipleTree from '../components/FeaturesMultipleTree';
import SamplesSettingCard from '../components/SamplesSettingCard';
import ProductQualityTable from '../components/ProductQualityTable';

import * as productApi from '../apis/metricSetApi';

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
            metricSet: null,
            isLoading : false
        };
    }

    render(){
        const {lang} = this.props;
        const {regionId} = this.props.params;
        const {data,dimensionIds,metricSet,isLoading} = this.state;
        let model = this.getModel();
        let treeStyle = {
            minHeight: 'calc(100vh - 420px)',
            maxHeight: 'calc(100vh - 360px)',
            overflow:'auto'
        };
        let tableStyle = {
            height: 'calc(100vh - 260px)',
            minHeight: 300
        };
        let partId = this.props.params["partId"] ? this.props.params["partId"] : 0;
        let pointIds = [];
        
        dimensionIds.forEach(dimensionId => {
            if((dimensionId.split('_'))[0] != "region"){
                let pointId = (dimensionId.split('_'))[1];
                pointIds.push(pointId);
            }
        });
        const exportUrl =`/export/ProductQualityExport`;
        let productQualityExportData = JSON.stringify({
            "PointIds" : pointIds,
            "PartId" : partId,
            "Limit" : data.limit,
            "TimeFrom" : data.timeFrom,
            "TimeTo" : data.timeTo,
            "Codes" : data.codes
        });
        return (
            <div>
                <div className='v-left-form'>
                    <SamplesSettingCard data={data} onChange={this.getSamplesSettingFormData.bind(this)}></SamplesSettingCard>
                    <Card title={lang.pointSelect}>
                        <FeaturesMultipleTree lang={lang} regionId={regionId} model={model} style={treeStyle} current={dimensionIds} onPointIdChange={this.getDimensionIds.bind(this)}></FeaturesMultipleTree>
                    </Card>
                    <div className='v-btn'>
                        <div className="v-query-btn">
                            <Button type="primary" loading={isLoading} onClick={this.handleGetProductQualityData.bind(this)}>{lang.query}</Button>
                        </div>
                    </div>
                </div>
                <div className='v-right-chart'>
                    <Card className='productQualityExport'>
                        <form className="productQualityExportForm" action={exportUrl} method="Post">
                            <input type="hidden" name="productQualityExportPost" value={productQualityExportData} />
                            <Button className="productQualityExportButton" type="ghost" htmlType="submit">{lang.export}</Button>               
                        </form>
                     </Card>
                    <div className='v-table-td'>
                        {
                            isLoading ? <div className="v-init-loading">
                                {lang.pleaseWaitLoadingData} <Spin />
                            </div> :
                                <ProductQualityTable data={metricSet} style={tableStyle}></ProductQualityTable>
                        }
                    </div>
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
        this.isMountedFlag = true;
        this.requestModelDetail(this.props);
    }

    componentWillReceiveProps(nextProps) {
        const isUpdate = nextProps.params.partId != this.props.params.partId ||
            nextProps.params.regionId != this.props.params.regionId;
        if(isUpdate){
            this.requestModelDetail(nextProps);
        }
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

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    requestModelDetail(nowProps){
        const {partId} = nowProps.params;
        const {getModelDetailRequest,listPartsRequest} = this.props;
        const {parts} = nowProps;
        if(parts){
            if(partId){
                const model = parts.getById(partId);
                if(model){
                    const dimensions = model.get('dimensions');
                    if(!dimensions){
                        getModelDetailRequest({modelId:partId});
                    }
                }
            }
        }else{
            listPartsRequest();
        }
    }

    getModel(){
        const {partId} = this.props.params;
        if(partId){
            const {parts} = this.props;
            const model = parts.getById(partId);
            return model;
        }
        return null;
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
            if((dimensionId.split('_'))[0] != "region"){
                let pointId = parseInt((dimensionId.split('_'))[1],10);
                if(pointId){
                    pointIds.push(pointId);
                }
            }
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
        if (this.state.isLoading) {return false;}
        this.setState({
            isLoading : true
        },() => {
            productApi.getMetricSet(options).then(({request,body}) => {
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
        'partGroups',
        'parts',
        'dimensions',
    ],
    actionProps: [
        'setError',
        'getModelDetailRequest',
        'listPartsRequest'
    ]
});