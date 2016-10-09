/**
 * Created by Administrator on 2016-7-6.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import {Button,Card,Radio,Checkbox,Input,Spin,message} from 'antd';

const RadioGroup = Radio.Group;

import SamplesSettingCard from '../components/SamplesSettingCard';
import CorrelationMatrixChart from '../components/CorrelationMatrixChart';
import PointsCorrelationTable from '../components/PointsCorrelationTable';

import * as correlationApi from '../apis/correlationApi';

class CorrelationMatrixPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            dimensionIds: [],
            searchValue: '',
            data: {
                timeFrom: undefined,
                timeTo: undefined,
                codes: '',
                limit: 50
            },
            isShowEmpty: true,
            chartType: 'line',
            metricSet: null,
            tableData: null,
            isLoading : false
        };
    }

    render(){

        const {lang} = this.props;
        const {data,metricSet,dimensionIds,tableData,chartType,searchValue,isShowEmpty} = this.state;
        let disabled = false;
        if(chartType == 'scatter'){
            disabled = true;
        }
        if(!tableData){
            return (
                <div className='v-init-loading'>
                    {lang.pleaseWaitLoadingData} <Spin />
                </div>
            )
        }
        
        const cardTitleHtml = <div>
            <RadioGroup value={chartType} onChange={this.handleChartTypeChange.bind(this)}>
                <Radio key="line" value='line'>{lang.tendencyChart}</Radio>
                <Radio key="scatter" value='scatter'>{lang.scatter}</Radio>
            </RadioGroup>
            <Checkbox checked={isShowEmpty} disabled={disabled} onChange={this.handleIsShowNullValueChange.bind(this)}>
                {lang.isShowNullValue}</Checkbox>
        </div>;
        let partId = this.props.params["partId"] ? this.props.params["partId"] : 0;
        const exportUrl =`/export/CorrelationMatrixExport?ModelId=${partId}&TimeFrom=${data.timeFrom}&TimeTo=${data.timeTo}&Limit=${data.limit}&Codes=${data.codes}`;
        const cardButtonHtml = <a href={exportUrl}>{lang.export}</a>;
        return (
            <div>
                <div className='v-left-form' >
                    <SamplesSettingCard data={data} onChange={this.getSamplesSettingFormData.bind(this)}></SamplesSettingCard>
                    <div className='v-btn'>
                        <div className="v-query-btn">
                            <Button type="primary"  loading={this.state.isLoading} onClick={this.handleQueryCorrelationMatrixData.bind(this)}>{lang.query}</Button>
                        </div>
                    </div>
                </div>
                <div className='v-right-chart'>
                    <Card title={cardTitleHtml} extra={cardButtonHtml}>
                        <CorrelationMatrixChart data={metricSet} animation={false} chartType={chartType}></CorrelationMatrixChart>
                    </Card>
                    <ul className='v-point-search-ul'>
                        <li>{lang.monitoring}：</li>
                        <li><Input value={searchValue} onChange={this.handleSearchValueChange.bind(this)}/></li>
                        <li><Button onClick={this.handleQueryPoint.bind(this)}>{lang.ok}</Button></li>
                    </ul>
                    <PointsCorrelationTable lang={lang} selectedKeys={dimensionIds} correlations={tableData.correlations} metricSet={tableData.metricSet}
                                            pageSize={50} onChange={this.getDimensionIds.bind(this)}></PointsCorrelationTable>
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
        const {data} = this.state;
        this.initTableData(data);
    }

    componentWillUpdate(nextProps,nextState){
        const isUpdate = nextProps.params.partId != this.props.params.partId;
        const {data} = this.state;
        if(isUpdate){
            this.initTableData(data);
            this.setState({
                dimensionIds: []
            });
        }
        if(nextState.dimensionIds != this.state.dimensionIds){
            this.handleGetCorrelationMatrixData(data,nextState.dimensionIds);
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

    handleQueryPoint(){

    }

    handleSearchValueChange(e){
        this.setState({
            searchValue: e.target.value
        });
    }

    handleChartTypeChange(e){
        this.setState({
            chartType: e.target.value
        });
    }

    initTableData(data){
        const {partId} = this.props.params;
        if(!data || !partId){
            return;
        }
        let options = {
            limit: data.limit,
            timeFrom: data.timeFrom,
            timeTo: data.timeTo,
            codes: data.codes,
            includeMetricSet: true,
            modelId: partId
        };
        correlationApi.getCorrelationMatrixData(options).then(({response, body}) => {
            if(this.isMountedFlag){
                this.setState({
                    tableData: body
                });
            }
        });
    }

    handleQueryCorrelationMatrixData(){
        const {data,dimensionIds} = this.state;
        this.handleGetCorrelationMatrixData(data,dimensionIds);
    }

    handleGetCorrelationMatrixData(data,dimensionIds){
        if (this.state.isLoading) {return false;}
        const {partId} = this.props.params;
        if(!data || !partId){
            return;
        }
        this.setState({isLoading : true});
        let options = {
            limit: data.limit,
            timeFrom: data.timeFrom,
            timeTo: data.timeTo,
            codes: data.codes,
            includeMetricSet: true,
            modelId: partId,
            dimensionIds: dimensionIds
        };
        correlationApi.getCorrelationMatrixData(options).then(({response, body}) => {
            if(this.isMountedFlag){
                this.setState({
                    metricSet: body.metricSet,
                    isLoading : false
                });
            }
        }).catch(err => {
            if(this.isMountedFlag){
                this.setState({
                    isLoading : false
                });
            }
            this.props.setError(err);
        });
    }

    getSamplesSettingFormData(values){
        this.setState({
            data: values
        });
        webtop.setLocalStorageItem('sampleSetting',JSON.stringify(values));
    }

    getDimensionIds(keys){
        this.setState({
            dimensionIds: keys
        });
    }
}

export default reduxUtility.connectComponent({
    component: CorrelationMatrixPage,
    stateProps: [
        'appState',
        'lang',
        'regions',
        'dimensions',
        'models'
    ],
    actionProps: [
        'setError',
        'getModelDetailRequest'
    ]
});