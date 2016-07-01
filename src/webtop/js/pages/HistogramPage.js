/**
 * Created by jianglei on 2016/4/27.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import HistogramChart from '../components/HistogramChart';
import SamplesSettingCard from  '../components/SamplesSettingCard';

import * as histogramApi from  '../apis/histogramApi';
import ExportAction from '../actions/exportActions';

import {Card,Button,message} from 'antd';

class HistogramPage extends Component {

    constructor() {
        super();
        this.state = {
            histogramData:null,
            sampleFormData: {
                timeFrom: undefined,
                timeTo: undefined,
                codes: '',
                limit: 50
            }
        };
    }

    render() {
        const {lang} = this.props;
        const {sampleFormData,histogramData} = this.state;
        return (
            <div className='v-points-chart'>
                <div className='v-points-form'>
                    <SamplesSettingCard data={sampleFormData} onChange={this.getSamplesSettingFormData.bind(this)}></SamplesSettingCard>
                    <div className='v-btn'>
                        <Button type="primary" onClick={this.handleQuery.bind(this)}>{lang.query}</Button>
                    </div>
                </div>
                <div className='v-points-right-content'>
                    <div className='v-points-right-content-top-tools'>
                        <div className='v-export-btn'>
                            <Button onClick={this.handleExportPdf.bind(this)}>{lang.export}</Button>
                        </div>
                    </div>
                    <div className='v-points-right-content-chart'>
                        <Card title={lang.histogramChart}>
                            <HistogramChart histogramData={histogramData} animation={false}></HistogramChart>
                        </Card>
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
                sampleFormData: data
            });
        }
    }

    componentDidMount(){
        let options = this.setRequestAgrs(this.props);
        if(options){
            this.getHistogramData(options);
        }
    }

    componentWillUpdate(nextProps,nextState){
        const isUpdate = nextProps.params.partId != this.props.params.partId ||
                nextProps.params.regionId != this.props.params.regionId ||
                nextProps.params.pointId != this.props.params.pointId;
        if(isUpdate){
            let options = this.setRequestAgrs(nextProps);
            if(options){
                this.getHistogramData(options);
            }
        }
    }

    handleExportPdf() {
        let options = this.setRequestAgrs(this.props);
        if(options){
            ExportAction('histogramReport', options);
        }else{
            const {lang} = this.props;
            message.error(lang.noPointSelect);
        }
    }

    handleQuery() {
        let options = this.setRequestAgrs(this.props);
        if(options){
            this.getHistogramData(options);
        }else{
            const {lang} = this.props;
            message.error(lang.noPointSelect);
        }
    }

    getHistogramData(options){
        histogramApi.getHistogramData(options).then(({response, body}) => {
            this.setState({
                histogramData: body.values
            });
        }).catch(err => {
            this.props.setError(err);
        });
    }

    setRequestAgrs(nowProps){
        const {pointId} = nowProps.params;
        if(pointId && !isNaN(parseInt(pointId))){
            const {sampleFormData} = this.state;
            let options = sampleFormData;
            options.dimensionId = pointId;
            return options;
        }
        return null;
    }

    getSamplesSettingFormData(values){
        this.setState({
            sampleFormData: values
        });
        webtop.setLocalStorageItem('sampleSetting',JSON.stringify(values));
    }
}

export default reduxUtility.connectComponent({
    component: HistogramPage,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});
