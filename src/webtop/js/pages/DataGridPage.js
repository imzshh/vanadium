/**
 * Created by benyue.liu on 2016/5/9.
 */
import React, {Component, PropTypes} from 'react';
import ReactDOM from 'react-dom';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import DateTime from '../utilities/DateTime';
import {Button,Spin,Card,Form,message,Table,Dropdown,Icon,Popover} from 'antd';
import {getMetricSet,abandonDimension} from '../apis/metricSetApi';
import SamplesSettingCard from '../components/SamplesSettingCard';
import FeaturesMultipleTree from '../components/FeaturesMultipleTree';
import AbandonDimensionBox from '../components/AbandonDimensionBox';
import DataGridTable from '../components/DataGridTable';

const FormItem = Form.Item;

class DataGridPage extends Component {
    constructor(props){
        super(props);
        this.state = {
            sampleFormData:{
                timeFrom: null,
                timeTo: null,
                codes: '',
                limit: 50
            },
            cycles: [],
            dimensions: null,
            dimensionIds: [],
            selectedDimensionIdKeys: [],
            sampleVisible: false,
            metrics: [],
            isLoading : false
        };
    }

    render(){
        let {lang,parts} = this.props;
        const {partId,regionId} = this.props.params;
        let {cycles,dimensions,metrics,sampleFormData,dimensionIds,selectedDimensionIdKeys} = this.state;
        const treeStyle = {
            minHeight: 'calc(100vh - 460px)',
            maxHeight: 'calc(100vh - 400px)',
            overflow:'auto'
        };
        let model = parts.getById(partId);
        const exportUrl = `/export/MetricSet?partId=${partId}&DimensionIds=${dimensionIds}&timeFrom=${sampleFormData.timeFrom}&timeTo=${this.state.sampleFormData.timeTo}&Limit=${sampleFormData.limit}&Codes=${sampleFormData.codes}`;
        return (
            <div>
                <div className='v-left-form'>
                    <SamplesSettingCard data={sampleFormData} onChange={this.getSamplesSettingFormData.bind(this)}></SamplesSettingCard>
                    <Card title={lang.pointSelect}>
                        <FeaturesMultipleTree style={treeStyle} multiple={true} lang={lang} regionId={regionId} model={model} current={selectedDimensionIdKeys}
                                              onPointIdChange={this.getDimensionIds.bind(this)}/>
                    </Card>
                    <div className='v-btn'>
                        <div className="v-query-btn">
                            <Button type="primary" loading={this.state.isLoading}  onClick={this.handleQuery.bind(this)}>{lang.query}</Button>
                        </div>
                    </div>
                </div>
                <div className='v-right-chart-top-tools'>
                    <div className='v-export-btn'>
                        <a href={exportUrl}>{lang.export}</a>
                    </div>
                </div>
                <div className='v-right-chart-content'>
                    <DataGridTable cycles={cycles} dimensions={dimensions} metrics={metrics} dimensionIds={dimensionIds}
                                   onChange={this.handleQuery.bind(this)}/>
                </div>
            </div>
        )
    }

    componentWillMount(){
        let data = webtop.getLocalStorageItem('dataGridSampleSetting');
        if(data){
            data = webtop.jsonParse(data);
            this.setState({
                sampleFormData: data
            });
        }
    }

    componentDidMount(){
        this.isMountedFlag = true;
        this.getGridData(this.props);
        const {partId} = this.props.params;
        if(partId){
            this.getModels(this.props,partId);
        }
    }

    componentWillReceiveProps(nextProps){
        const {partId} = nextProps.params;
        const isUpdate = nextProps.params.partId != this.props.params.partId ||
            nextProps.params.regionId != this.props.params.regionId;
        if(isUpdate){
            this.getGridData(nextProps);
        }
        if(partId != this.props.params.partId){
            this.getModels(nextProps,partId);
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

    getDimensionIds(values){
        let keys = [];
        if(values && values.length){
            values.forEach(value => {
                const dimensionList = value.split('_');
                if(dimensionList[0] == 'dimension'){
                    keys.push(dimensionList[1]);
                }
            });
        }
        this.setState({
            selectedDimensionIdKeys: values,
            dimensionIds: keys
        });
    }

    getSamplesSettingFormData(values){
        this.setState({
            sampleFormData: values
        });
        webtop.setLocalStorageItem('dataGridSampleSetting',JSON.stringify(values));
    }

    handleQuery(){
        this.getGridData(this.props);
    }

    getGridData(nowProps){
        if (this.state.isLoading) {return false;}
        if(this.isMountedFlag){
            this.setState({isLoading : true});
        }
        const {partId} = nowProps.params;
        if(partId){
            this.getMetricSetRequest(partId);
        }else{
            if(this.isMountedFlag){
                this.setState({isLoading : false});
            }
            const {lang} = this.props;
            message.error(lang.noSelectedPart);
        }
    }

    getMetricSetRequest(partId){
        const {sampleFormData} = this.state;
        let options = {
            timeFrom: sampleFormData.timeFrom,
            timeTo: sampleFormData.timeTo,
            modelId: partId,
            codes: sampleFormData.codes,
            limit: sampleFormData.limit,
            includeDimensionStatistic: false
        };
        getMetricSet(options).then(({response,body}) => {
            let result = body.metricSet;
            if(this.isMountedFlag){
                this.setState({
                    cycles: result.cycles,
                    dimensions: result.dimensions,
                    metrics: result.metrics ,
                    isLoading : false
                });
            }
        }).catch(err => {
            if(this.isMountedFlag) {
                this.setState({isLoading: false});
                this.props.setError(err);
            }
        });
    }
}

export default reduxUtility.connectComponent({
    component: DataGridPage,
    stateProps: [
        'lang',
        'appState',
        'parts',
        'dimensions',
        'regions'
    ],
    actionProps: [
        'setError',
        'getModelDetailRequest'
    ]
});