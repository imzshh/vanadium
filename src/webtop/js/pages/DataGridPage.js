/**
 * Created by benyue.liu on 2016/5/9.
 */
import React, {Component} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';

import SamplesSettingCard from '../components/SamplesSettingCard';
import FeaturesMultipleTree from '../components/FeaturesMultipleTree';
import DataGridTable from '../components/DataGridTable';
import LoadingControl from 'LoadingControl';

import {getMetricSet} from '../apis/metricSetApi';

import {Button, Card, message} from 'antd';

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
        const {lang} = this.props;
        const {partId, regionId} = this.props.params;
        const {cycles, dimensions, metrics, sampleFormData, dimensionIds, selectedDimensionIdKeys, isLoading} = this.state;

        const treeStyle = {
            minHeight: 'calc(100vh - 460px)',
            maxHeight: 'calc(100vh - 400px)',
            overflow:'auto'
        };

        let exportUrl = `/export/metricSet?modelId=${partId}`;
        if (dimensionIds.length) {
            exportUrl += `&dimensionIds=${dimensionIds}`;
        }
        exportUrl += `&timeFrom=${sampleFormData.timeFrom}&timeTo=${this.state.sampleFormData.timeTo}&limit=${sampleFormData.limit}&codes=${sampleFormData.codes}`;

        return (
            <div>
                <div className='v-left-form'>
                    <SamplesSettingCard data={sampleFormData} onChange={this.getSamplesSettingFormData.bind(this)}/>
                    <Card title={lang.pointSelect}>
                        <FeaturesMultipleTree style={treeStyle} multiple={true} regionId={regionId}
                                              current={selectedDimensionIdKeys} partId={partId}
                                              onPointIdChange={this.getDimensionIds.bind(this)}/>
                    </Card>
                    <div className='v-btn'>
                        <div className="v-query-btn">
                            <Button type="primary" loading={isLoading} disabled={isLoading} onClick={this.getGridData.bind(this)}>{lang.query}</Button>
                        </div>
                    </div>
                </div>
                <div className='v-right-chart-top-tools'>
                    <div className='v-export-btn'>
                        <a href={exportUrl}>{lang.export}</a>
                    </div>
                </div>
                <div className='v-right-chart-content'>
                    {
                        isLoading ? <LoadingControl isLoading={isLoading}/> :
                            <DataGridTable cycles={cycles} dimensions={dimensions} metrics={metrics} dimensionIds={dimensionIds}
                                           onChange={this.getGridData.bind(this)}/>
                    }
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
        this.getGridData();
    }

    componentDidUpdate(nextProps){
        const isUpdate = nextProps.params.partId != this.props.params.partId ||
            nextProps.params.regionId != this.props.params.regionId;
        if(isUpdate){
            this.getGridData();
        }
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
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

    getGridData(){
        if (this.state.isLoading) {
            return;
        }
        const options = this.setMetricSetRequestParams();
        options && this.setState({
            isLoading : true
        },() => {
            this.getMetricSetRequest(options);
        });
    }

    setMetricSetRequestParams(){
        const {partId} = this.props.params;
        if(!partId){
            const {lang} = this.props;
            message.error(lang.noSelectedPart);
            return null;
        }
        const {sampleFormData} = this.state;
        const {timeFrom, timeTo, codes, limit} = sampleFormData || {};
        return {
            timeFrom: timeFrom,
            timeTo: timeTo,
            modelId: partId,
            codes: codes,
            limit: limit,
            includeDimensionStatistic: false
        };
    }

    getMetricSetRequest(options){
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
                this.setState({
                    isLoading: false
                });
                this.props.setError(err);
            }
        });
    }
}

export default reduxUtility.connectComponent({
    component: DataGridPage,
    stateProps: [
        'lang',
    ],
    actionProps: [
        'setError',
    ]
});