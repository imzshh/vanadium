/**
 * Created by jianglei on 2016/4/27.
 */
import React, {Component} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';

import HistogramChart from '../components/HistogramChart';
import SamplesSettingCard from  '../components/SamplesSettingCard';
import LoadingControl from 'LoadingControl';

import * as histogramApi from  '../apis/histogramApi';
import ExportAction from '../actions/exportActions';

import {
    Card,
    Button,
    message
} from 'antd';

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
            },
            isLoading : false
        };
    }

    render() {
        const {lang} = this.props;
        const {partId, pointId} = this.props.params;
        const {sampleFormData, histogramData, isLoading} = this.state;
        const {codes, limit, timeFrom, timeTo} = sampleFormData || {};

        const exportUrl =`/export/dimensionHistogram?modelId=${partId}&dimensionId=${pointId}&codes=${codes}&limit=${limit}&timeFrom=${timeFrom}&timeTo=${timeTo}`;
        const cardButtonHtml = <a href={exportUrl}>{lang.export}</a>;

        return (
            <div>
                <div className='v-points-form'>
                    <SamplesSettingCard data={sampleFormData} onChange={this.getSamplesSettingFormData.bind(this)}/>
                    <div className='v-btn'>
                        <div className="v-query-btn">
                            <Button type="primary"  loading={isLoading} disabled={isLoading} onClick={this.getHistogramData.bind(this)}>{lang.query}</Button>
                        </div>
                    </div>
                </div>
                <div className='v-points-chart-content'>
                    {
                        isLoading ? <LoadingControl isLoading={isLoading}/> :
                            <Card title={<div></div>} extra={cardButtonHtml}>
                                <HistogramChart chartData={histogramData} animation={false}/>
                            </Card>
                    }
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
        this.isMountedFlag = true;
        this.getHistogramData();
    }

    componentDidUpdate(nextProps,nextState){
        const isUpdate = nextProps.params.pointId != this.props.params.pointId;
        if(isUpdate){
            this.getHistogramData();
        }
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    getSamplesSettingFormData(values){
        this.setState({
            sampleFormData: values
        });
        webtop.setLocalStorageItem('sampleSetting',JSON.stringify(values));
    }

    handleExportPdf() {
        const options = this.setRequestParams();
        options && ExportAction('histogramReport', options);
    }

    getHistogramData(){
        if (this.state.isLoading) {
            return;
        }
        const options = this.setRequestParams();
        options && this.setState({
            isLoading : true
        },() => {
            this.histogramDataRequest(options);
        });
    }

    setRequestParams(){
        const {pointId} = this.props.params;
        if(!pointId){
            const {lang} = this.props;
            message.error(lang.noPointSelect);
            return null;
        }
        const {timeFrom, timeTo, codes, limit=50} = this.state.sampleFormData || {};
        return {
            timeFrom,
            timeTo,
            codes,
            limit,
            dimensionId: pointId
        };
    }

    histogramDataRequest(options){
        histogramApi.getHistogramData(options).then(({response, body}) => {
            if(this.isMountedFlag){
                this.setState({
                    histogramData: body.histogram,
                    isLoading : false
                });
            }
        }).catch(err => {
            if(this.isMountedFlag){
                this.setState({
                    isLoading : false
                });
                this.props.setError(err);
            }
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
