/**
 * Created by benyue.liu on 2016/10/14.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import {Button,Input,message} from 'antd';

import SkeletonChart from '../components/SkeletonChart';
import SamplesSettingModal from '../components/SamplesSettingModal';
import * as metricSetApi from '../apis/metricSetApi';

class SkeletonChartViewAndEditBox extends Component {

    constructor(props){
        super(props);
        this.state = {
            skeletonName: '',
            sampleSetData: {
                timeFrom: undefined,
                timeTo: undefined,
                codes: '',
                limit: 50
            },
            features: [],
            metricSet: null,
            backgroundImageBase64Data: '',
            deviationScaleTimes: 100,
            sampleSetModalVisible: false
        };
    }

    render(){
        const {lang} = this.props;
        const {skeletonName,sampleSetData,sampleSetModalVisible,features,backgroundImageBase64Data,metricSet,deviationScaleTimes} = this.state;
        const skeletonChartStyle = {
            position: 'relative',
            top: 0,
            left: 0,
            width: '500px',
            height: '500px'
        };
        return (
            <div>
                <div className='v-pointchart-content-top-tool'>
                    <ul className="v-report-name-ul">
                        <li>{lang.name}</li>
                        <li><Input value={skeletonName} disabled={true}/></li>
                    </ul>
                    <div className='v-toolbar' style={{marginLeft: '240px'}}>
                        <Button onClick={this.handleShowSampleSetModal.bind(this)}>{lang.sampleSet}</Button>
                        <SamplesSettingModal title={lang.changeSamplesSetting} data={sampleSetData} visible={sampleSetModalVisible} showContent={false}
                                             onQuery={this.getSampleSetFormData.bind(this)} onShowModal={this.handleHideSampleSetModal.bind(this)}/>
                    </div>
                </div>
                <div className="v-pointchart-content-chart">
                    <SkeletonChart style={skeletonChartStyle} isEdit={false} deviationScaleTimes={deviationScaleTimes} metricSet={metricSet} features={features} imgData={backgroundImageBase64Data} animation={false}/>
                </div>
            </div>
        )
    }

    componentWillMount(){
        let sampleSetting = webtop.getLocalStorageItem('sampleSetting');
        if(sampleSetting){
            sampleSetting = webtop.jsonParse(sampleSetting);
            this.setState({
                sampleSetData: sampleSetting
            });
        }
        const sample = sampleSetting ? sampleSetting : this.state.sampleSetData;
        const {data} = this.props;
        this.initSkeletonChartData(data,sample);
    }

    componentDidMount(){
        this.isMountedFlag = true;
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    componentWillReceiveProps(nextProps){
        const {data} = nextProps;
        if(data != this.props.data){
            const {sampleSetData} = this.state;
            this.initSkeletonChartData(data,sampleSetData);
        }
    }

    initSkeletonChartData(data,sample){
        if(data){
            const config = data.detail.components[0].componentConfig;
            const features = config ? config.features : [];
            const backgroundImageBase64Data = config ? config.backgroundImageBase64Data : '';
            this.setState({
                skeletonName: data.name,
                features: features,
                deviationScaleTimes: config.deviationScaleTimes || 100,
                backgroundImageBase64Data: backgroundImageBase64Data
            },() => {
                this.getMetricSetDataRequest(sample,features);
            });
        }
    }

    handleShowSampleSetModal(){
        this.setState({
            sampleSetModalVisible: true
        });
    }

    handleHideSampleSetModal(visible){
        this.setState({
            sampleSetModalVisible: visible
        });
    }

    getSampleSetFormData(values){
        this.setState({
            sampleSetData: values
        },() => {
            const {features} = this.state;
            this.getMetricSetDataRequest(values,features);
        });
        webtop.setLocalStorageItem('sampleSetting',JSON.stringify(values));
    }

    getMetricSetDataRequest(sample,features){
        const pointIds = [];
        if(features && features.length){
            features.forEach(feature => {
                pointIds.push(feature.pointXId);
                pointIds.push(feature.pointYId);
            });
        }
        if(!pointIds || !pointIds.length){
            return;
        }
        let options = {
            timeFrom: sample.timeFrom,
            timeTo: sample.timeTo,
            codes: sample.codes,
            limit: sample.limit,
            dimensionIds: pointIds,
            includeDimensionStatistic: true
        };
        metricSetApi.getMetricSet(options).then(({request,body}) => {
            if(this.isMountedFlag){
                this.setState({
                    metricSet: body.metricSet
                });
            }
        }).catch(err => {
            this.props.setError(err);
        });
    }
}

export default reduxUtility.connectComponent({
    component: SkeletonChartViewAndEditBox,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});