/**
 * Created by jianglei on 2016/4/27.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';

import HistogramChart from '../components/HistogramChart';
import SamplesSettingModal from  '../components/SamplesSettingModal';

import * as histogramApi from  '../apis/histogramApi';
import ExportAction from '../actions/exportActions';

import {Card,Button,message} from 'antd';

class HistogramPage extends Component {

    constructor() {
        super();
        this.state = {
            histogramData:null,
            sampleFormData: null,
            sampleVisible: false
        };
    }

    render() {
        const {lang} = this.props;
        const {sampleVisible,histogramData} = this.state;
        return (
            <div className='v-points-chart'>
                <div className='v-points-form'>
                    <Card title={lang.sampleSet} extra={<Button onClick={this.handleClick.bind(this)}>{lang.changeSamplesSetting}</Button>}>
                        <SamplesSettingModal title={lang.changeSamplesSetting} visible={sampleVisible} onQuery={this.getFormData.bind(this)} onDisplay={this.handleDisplaySampleModal.bind(this)}></SamplesSettingModal>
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
            sampleVisible: true
        });
    }

    getFormData(values){
        this.setState({
            sampleFormData: values
        });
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
