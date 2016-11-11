/**
 * Created by benyue.liu on 2016/11/9.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Button,message} from 'antd';
import SamplesSettingModal from './SamplesSettingModal';
import SkeletonChartSetModal from './SkeletonChartSetModal';
import * as metricSetApi from '../apis/metricSetApi';

class SkeletonChartDataRequestSetBox extends Component {

    constructor(props){
        super(props);
        this.state = {
            sampleSetModalVisible: false,
            skeletonChartSetModalVisible: false,
            sampleForm: {
                timeFrom: undefined,
                timeTo: undefined,
                codes: '',
                limit: 50
            },
            skeletonChartSet: null
        }
    }

    render(){
        const {lang} = this.props;
        const {modelId} = this.props.params;
        const {sampleSetModalVisible,sampleForm,skeletonChartSetModalVisible,skeletonChartSet} = this.state;
        return (
            <ul className="v-ul-inline-block v-ul-height">
                <li className="v-toolbar">
                    <Button onClick={this.handleShowSetSampleModalClick.bind(this)}>{lang.sampleSet}</Button>
                    <Button onClick={this.handleShowSetSkeletonChartModalClick.bind(this)}>{lang.skeletonChartEdit}</Button>
                    <SamplesSettingModal title={lang.changeSamplesSetting} data={sampleForm} visible={sampleSetModalVisible} showContent={false}
                                         onQuery={this.handleGetSampleFormData.bind(this)} onShowModal={this.handleHideSampleSetModal.bind(this)}/>
                    <SkeletonChartSetModal visible={skeletonChartSetModalVisible} params={{partId: modelId}} data={skeletonChartSet}
                                           onSure={this.handleSureSkeletonChartSet.bind(this)} onShowModal={this.handleShowOrHideSkeletonChartSetModal.bind(this)}/>
                </li>
            </ul>
        )
    }

    componentWillMount(){
        const {chartSet} = this.props;
        this.initStateSet(chartSet);
    }

    componentDidMount(){
        this.isMountedFlag = true;
    }

    componentDidUpdate(nextProps,nextState){
        const {sampleForm,skeletonChartSet} = this.state;
        const isUpdateDom = sampleForm != nextState.sampleForm ||
            skeletonChartSet != nextState.skeletonChartSet;
        if(isUpdateDom){
            this.getSkeletonMetricSetDataRequest();
        }
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    initStateSet(chartSet){
        if(chartSet){
            const {skeletonChartSet,timeFrom,timeTo,codes,limit} = chartSet;
            this.setState({
                skeletonChartSet: skeletonChartSet,
                sampleForm: {
                    timeFrom: timeFrom || undefined,
                    timeTo: timeTo || undefined,
                    codes: codes || '',
                    limit: limit || 50,
                }
            });
        }
    }

    handleSureSkeletonChartSet(data){
        this.setState({
            skeletonChartSet: data
        });
    }

    handleShowSetSkeletonChartModalClick(){
        const {lang} = this.props;
        const {modelId} = this.props.params;
        if(!modelId){
            message.error(lang.noSelectedPart);
            return;
        }
        this.setState({
            skeletonChartSetModalVisible: true
        });
    }

    handleShowOrHideSkeletonChartSetModal(visible){
        this.setState({
            skeletonChartSetModalVisible: visible
        });
    }

    handleShowSetSampleModalClick(){
        const {lang} = this.props;
        const {modelId} = this.props.params;
        if(!modelId){
            message.error(lang.noSelectedPart);
            return;
        }
        this.setState({
            sampleSetModalVisible: true
        });
    }

    handleGetSampleFormData(data){
        this.setState({
            sampleForm: data
        });
    }

    handleHideSampleSetModal(visible){
        this.setState({
            sampleSetModalVisible: visible
        });
    }

    getSkeletonMetricSetDataRequest(){
        const {sampleForm,skeletonChartSet} = this.state;
        if(!skeletonChartSet){
            return;
        }
        const pointIds = [];
        const components = skeletonChartSet.detail.components;
        const config = components[0].componentConfig;
        const features = config ? config.features : [];
        const backgroundImageBase64Data = config ? config.backgroundImageBase64Data : '';
        const deviationScaleTimes = config ? config.deviationScaleTimes : 100;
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
            timeFrom: sampleForm.timeFrom,
            timeTo: sampleForm.timeTo,
            codes: sampleForm.codes,
            limit: sampleForm.limit,
            dimensionIds: pointIds,
            includeDimensionStatistic: true
        };
        metricSetApi.getMetricSet(options).then(({request,body}) => {
            if(this.isMountedFlag){
                let newChartSet = {
                    timeFrom: sampleForm.timeFrom,
                    timeTo: sampleForm.timeTo,
                    codes: sampleForm.codes,
                    limit: sampleForm.limit,
                    backgroundImageBase64Data: backgroundImageBase64Data,
                    features: features,
                    deviationScaleTimes: deviationScaleTimes,
                    title: skeletonChartSet.name,
                    skeletonChartSet: skeletonChartSet
                };
                const {onSubmit,chartSet} = this.props;
                if(chartSet){
                    newChartSet = Object.assign({},chartSet,newChartSet);
                }
                if(onSubmit){
                    onSubmit({
                        chartSet: newChartSet,
                        metricSet: body.metricSet
                    });
                }
            }
        }).catch(err => {
            if(this.isMountedFlag){
                this.props.setError(err);
            }
        });
    }
}

export default reduxUtility.connectComponent({
    component: SkeletonChartDataRequestSetBox,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});