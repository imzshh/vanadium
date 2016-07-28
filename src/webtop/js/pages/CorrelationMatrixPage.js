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
            tableData: null
        }
    }

    render(){

        const {lang} = this.props;
        const {data,metricSet,dimensionIds,tableData,chartType,searchValue,isShowEmpty} = this.state;
        const msgStyle = {
            fontSize: '14px',
            textAlign: 'center',
            marginTop: '40px',
            color: '#999'
        };
        if(!tableData){
            return (
                <div style={msgStyle}>
                    请稍后，数据正在加载中 <Spin />
                </div>
            )
        }
        let disabled = false;
        if(chartType == 'scatter'){
            disabled = true;
        }
        return (
            <div>
                <div className='v-left-form' >
                    <SamplesSettingCard data={data} onChange={this.getSamplesSettingFormData.bind(this)}></SamplesSettingCard>
                    <div className='v-btn'>
                        <Button style={{marginLeft:'10px',marginTop:'1em'}} type="primary" onClick={this.handleQueryCorrelationMatrixData.bind(this)}>{lang.query}</Button>
                    </div>
                </div>
                <div className='v-right-chart-top-tools'>
                    <RadioGroup value={chartType} onChange={this.handleChartTypeChange.bind(this)}>
                        <Radio key="line" value='line'>{lang.tendencyChart}</Radio>
                        <Radio key="scatter" value='scatter'>{lang.scatter}</Radio>
                    </RadioGroup>
                    <Checkbox checked={isShowEmpty} disabled={disabled} onChange={this.handleIsShowNullValueChange.bind(this)}>{lang.isShowNullValue}</Checkbox>
                    <div className='v-export-btn'>

                    </div>
                </div>
                <div className='v-right-chart-content'>
                    <CorrelationMatrixChart data={metricSet} animation={false} height={400} chartType={chartType}></CorrelationMatrixChart>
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
            this.initTableData(data);
        }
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
        if(!data || !partId || isNaN(parseInt(partId))){
            return;
        }
        let options = {
            limit: data.limit,
            timeFrom: data.timeFrom,
            timeTo: data.timeTo,
            codes: data.codes,
            modelId: partId
        };
        correlationApi.getCorrelationMatrixData(options).then(({response, body}) => {
            this.setState({
                tableData: body
            });
        });
    }

    handleQueryCorrelationMatrixData(){
        const {data,dimensionIds} = this.state;
        this.handleGetCorrelationMatrixData(data,dimensionIds);
    }

    handleGetCorrelationMatrixData(data,dimensionIds){
        const {partId} = this.props.params;
        if(!data || !partId || isNaN(parseInt(partId))){
            return;
        }
        let options = {
            limit: data.limit,
            timeFrom: data.timeFrom,
            timeTo: data.timeTo,
            codes: data.codes,
            modelId: partId,
            dimensionIds: dimensionIds
        };
        correlationApi.getCorrelationMatrixData(options).then(({response, body}) => {
            this.setState({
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
        'features',
        'models'
    ],
    actionProps: [
        'setError',
        'getModelDetailRequest'
    ]
});