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
                limit: 50,
                isLoading : false
            }
        };
    }

    render() {
        const {lang} = this.props;
        const {sampleFormData,histogramData} = this.state;
        let partId = this.props.params["partId"] ? this.props.params["partId"] : 0;
        let pointId = this.props.params["pointId"] ? this.props.params["pointId"] : 0;
        const exportUrl =`/export/HistogramExport?PartId=${partId}&PointId=${pointId}&Codes=${sampleFormData.codes}&Limit=${sampleFormData.limit}&timeFrom=${sampleFormData.timeFrom}&timeTo=${sampleFormData.timeTo}`;
        const cardButtonHtml = <a href={exportUrl}>{lang.export}</a>;
        return (
            <div>
                <div className='v-points-form'>
                    <SamplesSettingCard data={sampleFormData} onChange={this.getSamplesSettingFormData.bind(this)}></SamplesSettingCard>
                    <div className='v-btn'>
                        <div className="v-query-btn">
                            <Button type="primary"  loading={this.state.isLoading} onClick={this.handleQuery.bind(this)}>{lang.query}</Button>
                        </div>
                    </div>
                </div>
                <div className='v-points-chart-content'>
                    <Card title={<div></div>} extra={cardButtonHtml}>
                        <HistogramChart histogramData={histogramData} animation={false} lang={lang}></HistogramChart>
                    </Card>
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

    componentWillUnmount(){
        this.isMountedFlag = false;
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
        if (this.state.isLoading) {return false;}
        this.setState({isLoading : true});
        histogramApi.getHistogramData(options).then(({response, body}) => {
            if(this.isMountedFlag){
                this.setState({
                    histogramData: body.histogram,
                    isLoading : false
                });
            }
        }).catch(err => {
            if(this.isMountedFlag){
                this.setState({isLoading : false});
            }
            this.props.setError(err);
        });
    }

    setRequestAgrs(nowProps){
        const {pointId} = nowProps.params;
        if(pointId){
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
