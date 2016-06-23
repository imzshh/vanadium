/**
 * Created by jianglei on 2016/4/27.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';

import HistogramChart from '../components/HistogramChart';
import SamplesSettingModal from  '../components/SamplesSettingModal';

import * as histogramApi from  '../apis/histogramApi';
import ExportAction from '../actions/exportActions';

import {Card,Form,Button,message} from 'antd';

const createForm = Form.create;

class HistogramPage extends Component {

    constructor() {
        super();
        this.state = {
            histogramData:null,
            sampleFormData: null,
            sampleVisible: false,
            SamplesSettingModal: createForm()(SamplesSettingModal),
            sampleContent:''
        };
    }

    render() {
        const {lang} = this.props;
        const {sampleContent,sampleVisible,histogramData,SamplesSettingModal} = this.state;
        return (
            <div className='v-points-chart'>
                <div className='v-points-form'>
                    <Card title={lang.sampleSet} extra={<Button onClick={this.handleClick.bind(this)}>{lang.changeSamplesSetting}</Button>}>
                        <SamplesSettingModal title={lang.changeSamplesSetting} visible={sampleVisible} onQuery={this.getFormData.bind(this)} onDisplay={this.handleDisplaySampleModal.bind(this)}></SamplesSettingModal>
                        {sampleContent}
                    </Card>
                    <div className='v-btn'>
                        <Button type="primary" onClick={this.handleQuery.bind(this)}>{lang.query}</Button>
                        <Button onClick={this.handleExportPdf.bind(this)}>{lang.export}</Button>
                    </div>
                </div>
                <div className='v-points-right-content'>
                    <Card>
                        <HistogramChart histogramData={histogramData}></HistogramChart>
                    </Card>
                </div>
            </div>
        )
    }

    handleClick(){
        this.setState({
            sampleVisible: true,
            SamplesSettingModal: createForm()(SamplesSettingModal)
        });
    }

    getFormData(values){
        let sampleContent = '';
        if(values){
            let timeFrom = this.formatTime(values.timeFrom,'-');
            let timeTo = this.formatTime(values.timeTo,'-');
            values.timeFrom = timeFrom;
            values.timeTo = timeTo;
            sampleContent = '最近'+ values.limit + '个样本' + ',测量时间从'+ timeFrom + '到' + timeTo;
            if(!timeFrom || !timeTo){
                sampleContent = '最近'+ values.limit + '个样本';
            }
        }
        this.setState({
            sampleFormData: values,
            sampleContent: sampleContent
        });
    }

    formatTime(time,symbol){
        if(time) {
            let year = time.getFullYear();
            let month = time.getMonth() + 1 >= 10 ? time.getMonth() + 1 : '0' + (time.getMonth() + 1);
            let day = time.getDate() >= 10 ? time.getDate() : '0' + time.getDate();
            let hour = time.getHours() >= 10 ? time.getHours() : '0' + time.getHours();
            let minute = time.getMinutes() >= 10 ? time.getMinutes() : '0' + time.getMinutes();
            let second = time.getSeconds() >= 10 ? time.getSeconds() : '0' + time.getSeconds();
            if(symbol){
                return year + symbol + month + symbol + day + ' ' + hour + ':' + minute + ':' + second;
            }
            return year + '/' + month + '/' + day + ' ' + hour + ':' + minute + ':' + second;
        }
        return '';
    }

    handleExportPdf() {
        const {pointId} = this.props.params;
        if(!pointId || isNaN(parseInt(pointId))){
            const {lang} = this.props;
            this.props.setError(lang.noPointSelect);
            return;
        }
        const {sampleFormData} = this.state;
        let options = sampleFormData;
        options.dimensionId = pointId;
        ExportAction('histogramReport', options);
    }

    handleQuery() {
        const {pointId} = this.props.params;
        if(pointId && !isNaN(parseInt(pointId))){
            const {sampleFormData} = this.state;
            let options = sampleFormData;
            options.dimensionId = pointId;
            histogramApi.getHistogramData(options).then(({response, body}) => {
                this.setState({
                    histogramData: body.values
                });
            }).catch(err => {
                this.props.setError(err);
            });
        }else{
            const {lang} = this.props;
            this.props.setError(lang.noPointSelect);
        }
    }

    handleDisplaySampleModal(visible){
        this.setState({
            sampleVisible: visible
        });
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
