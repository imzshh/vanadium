/**
 * Created by benyue.liu on 2016/11/2.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Modal,Button,Form,Select,Checkbox,InputNumber,Radio,Input,message} from 'antd';

const Option = Select.Option;
const RadioGroup = Radio.Group;
const RadioButton = Radio.Button;

import SelectPointsForm from './SelectPointsForm';
import SamplesSettingModal from './SamplesSettingModal';
import ChartDescriptionBox from './ChartDescriptionBox';
import SkeletonChartSetModal from './SkeletonChartSetModal';
import * as metricSetApi from '../apis/metricSetApi';
import * as histogramApi from  '../apis/histogramApi';
import * as controlChartApi from '../apis/controlChartApi';

class SetDescriptionChartModal extends Component {

    constructor(props){
        super(props);
        this.state = {
            selectPointsModalVisible: false,
            sampleSetModalVisible: false,
            skeletonChartSetModalVisible: false,
            sampleForm:{
                timeFrom: undefined,
                timeTo: undefined,
                codes: '',
                limit: 50
            },
            chartType: 'line',
            subGroupCapacity: 5,
            controlChartModes: "Average-Range",
            isShowNullValue: false,
            dimensionIds: null,
            modelId: undefined,
            chart: 'tendency',
            metricSet: null,
            chartSet: null,
            title: undefined
        };
    }

    render(){
        const {lang,visible,isEdit} = this.props;
        const {selectPointsModalVisible,sampleSetModalVisible,sampleForm,modelId,metricSet,chartType,isShowNullValue,chart,
                subGroupCapacity,controlChartModes,chartSet,title,skeletonChartSetModalVisible} = this.state;
        const parts = this.getPartsList();
        const loopOption = data => {
            if(!data){
                return [];
            }
            const optionsHtml = [];
            data.forEach(item => {
                optionsHtml.push(<Option key={item.key} value={item.key}>{item.name}</Option>);
            });
            return optionsHtml;
        };
        const charts = [{
            key: 'tendency',
            name: lang.tendencyChart
        },{
            key: 'histogram',
            name: lang.histogramChart
        },{
            key: 'control',
            name: lang.controlChart
        },{
            key: 'skeleton',
            name: lang.skeletonChart
        },{
            key: 'qualificationRate',
            name: lang.percentageOfPassReport
        },{
            key: 'sixSigma',
            name: lang.sixSigmaReport
        },{
            key: 'cpCpk',
            name: lang.cpCpkReport
        },{
            key: 'cii',
            name: lang.ciiReport
        },{
            key: 'pareto',
            name: lang.paretoChart
        },{
            key: 'correlationTrendChart',
            name: lang.correlationTrendChart
        }];
        const titleHtml = <ul className="v-ul-inline-block">
            <li>
                <Input value={title} placeholder={lang.title} disabled={!isEdit} onChange={this.handleSetChartTitleChange.bind(this)}/>
            </li>
            {
                isEdit ? <li>
                    <Select value={chart} placeholder={lang.chart} onChange={this.handleSelectChartChange.bind(this)} style={{width: '120px'}}>
                        {loopOption(charts)}
                    </Select>
                </li> : ''
            }
            {
                isEdit ? <li>
                    <Select value={modelId} placeholder={lang.part} onChange={this.handleSelectPartIdChange.bind(this)} style={{width: '120px'}}>
                        {loopOption(parts)}
                    </Select>
                </li> : ''
            }
        </ul>;
        const footerBtn = <div className="v-toolbar">
            <Button type="primary" onClick={this.handleSettingChartOk.bind(this)}>{lang.ok}</Button>
            <Button onClick={this.handleSettingCancel.bind(this)}>{lang.cancel}</Button>
        </div>;
        return (
            <Modal title={titleHtml} visible={visible} footer={isEdit ? footerBtn : ''} width="650px" onCancel={this.handleSettingCancel.bind(this)}>
                {
                    isEdit ?
                    <ul className="v-ul-inline-block v-ul-height" style={{paddingLeft: '16px'}}>
                        <li className="v-toolbar">
                            {
                                chart != 'skeleton' ?
                                    <Button onClick={this.handleShowSelectPointsModalClick.bind(this)}>{lang.pointSelect}</Button> : ''
                            }
                            <Button onClick={this.handleShowSetSampleModalClick.bind(this)}>{lang.sampleSet}</Button>
                            {
                                chart == 'skeleton' ?
                                    <Button onClick={this.handleShowSetSkeletonChartModalClick.bind(this)}>{lang.skeletonChartEdit}</Button> : ''
                            }
                            <SelectPointsForm pointsVisible={selectPointsModalVisible} partId={modelId} onSelectPoints={this.handleSelectedPointsOk.bind(this)}
                                              onShowModal={this.handleShowOrHideSelectPointsModal.bind(this)} />
                            <SamplesSettingModal title={lang.changeSamplesSetting} data={sampleForm} visible={sampleSetModalVisible} showContent={false}
                                                 onQuery={this.handleGetSampleFormData.bind(this)} onShowModal={this.handleShowOrHideSampleSetModal.bind(this)}/>
                            <SkeletonChartSetModal visible={skeletonChartSetModalVisible} params={{partId: modelId}}
                                                   onSure={this.handleSureSkeletonChartSet.bind(this)} onShowModal={this.handleShowOrHideSkeletonChartSetModal.bind(this)}/>
                        </li>
                         {
                             chart == 'control' ?
                                 <li>
                                     <Select value={controlChartModes} onChange={this.handleSelectControlChartModesChange.bind(this)}>
                                         <Option value="Average-Range">{lang.averageAndRange}</Option>
                                         <Option value="Average-StandardDeviation">{lang.averageAndStandardDeviation}</Option>
                                         <Option value="Individual-MovingRange">{lang.individualMovingRange}</Option>
                                     </Select>
                                 </li> : ''
                         }
                        {
                            chart == 'control' ?
                                <li>
                                    <InputNumber value={subGroupCapacity} onChange={this.handleSubGroupCapacityChange.bind(this)}/>
                                </li> : ''
                        }
                        {
                             chart == 'tendency' ?
                                 <li>
                                     <RadioGroup value={chartType}
                                                 onChange={this.handleChartTypeChanged.bind(this)}>
                                         <RadioButton key="line" value='line'>{lang.line}</RadioButton>
                                         <RadioButton key="bar" value='bar'>{lang.bar}</RadioButton>
                                     </RadioGroup>
                                 </li> : ''
                         }
                         {
                             chart == 'tendency' ?
                             <li>
                                 <Checkbox defaultChecked={isShowNullValue}
                                           onChange={this.handleShowNullValueChanged.bind(this)}>{lang.isShowNullValue}</Checkbox>
                             </li> : ''
                         }
                    </ul> : ''
                }
                <ChartDescriptionBox data={metricSet} chartSet={chartSet} animation={false}/>
            </Modal>
        )
    }

    componentWillMount(){
        const {data} = this.props;
        this.initComponent(data);
    }

    componentDidMount(){
        this.isMountedFlag = true;
    }

    componentWillReceiveProps(nextProps){
        const {data} = nextProps;
        if(data != this.props.data){
            this.initComponent(data);
        }
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    componentDidUpdate(nextProps,nextState){
        const {sampleForm,dimensionIds,chart} = this.state;
        const isUpdateComponent = sampleForm != nextState.sampleForm ||
            dimensionIds != nextState.dimensionIds ||
            (chart != nextState.chart && dimensionIds && dimensionIds.length && sampleForm);
        if(isUpdateComponent){
            this.requestChartData(chart);
        }
    }

    initComponent(data){
        if(data){
            const {metricSet,chartSet,title,modelId} = data;
            const {type} = chartSet || {};
            this.setState({
                chart: type || 'tendency',
                chartSet: chartSet,
                title: title,
                modelId: modelId,
                metricSet: metricSet || null
            });
        }
    }

    handleSureSkeletonChartSet(data){
        this.getMetricSetDataRequest(data);
    }

    handleShowSetSkeletonChartModalClick(){
        this.setState({
            skeletonChartSetModalVisible: true
        });
    }

    handleShowOrHideSkeletonChartSetModal(visible){
        this.setState({
            skeletonChartSetModalVisible: visible
        });
    }

    handleSetChartTitleChange(e){
        this.setState({
            title: e.target.value
        });
    }

    requestChartData(chart){
        if(chart == 'histogram'){
            this.getHistogramDataRequest();
        }else if(chart == 'control'){
            this.getControlChartsDataRequest();
        }else{
            this.listMetricsRequest();
        }
    }

    handleSubGroupCapacityChange(value){
        this.setState({
            subGroupCapacity: value
        });
    }

    handleSelectControlChartModesChange(value){
        this.setState({
            controlChartModes: value
        });
    }

    handleChartTypeChanged(e) {
        this.setState({
            chartType: e.target.value
        });
    }

    handleShowNullValueChanged(e) {
        this.setState({
            isShowNullValue: e.target.checked
        });
    }

    handleSelectChartChange(value){
        this.setState({
            chart: value
        });
    }

    handleSelectPartIdChange(value){
        this.setState({
            modelId: value
        });
    }

    handleSelectedPointsOk(keys){
        this.setState({
            dimensionIds: keys
        })
    }

    handleShowOrHideSelectPointsModal(visible){
        this.setState({
            selectPointsModalVisible: visible
        });
    }

    handleShowSelectPointsModalClick(e){
        const {modelId} = this.state;
        if(!modelId){
            const {lang} = this.props;
            message.error(lang.noSelectedPart);
            return;
        }
        this.setState({
            selectPointsModalVisible: true
        });
    }

    handleShowSetSampleModalClick(){
        this.setState({
            sampleSetModalVisible: true
        });
    }

    handleGetSampleFormData(data){
        this.setState({
            sampleForm: data
        });
    }

    handleShowOrHideSampleSetModal(visible){
        this.setState({
            sampleSetModalVisible: visible
        });
    }

    handleSettingChartOk(){
        const {onChange,onShowModal,data,lang} = this.props;
        const {metricSet,title,modelId,chartSet} = this.state;
        if(!title){
            message.error(lang.titleNotNull);
            return;
        }
        if(onChange && metricSet){
            let setData = {metricSet,chartSet,title,modelId};
            if(data){
                setData = Object.assign({},data,setData);
            }
            onChange(setData);
        }
        if(onShowModal){
            onShowModal(false);
        }
    }

    handleSettingCancel(){
        const {onShowModal} = this.props;
        if(onShowModal){
            onShowModal(false);
        }
    }

    getPartsList(){
        const {groups} = this.props;
        if(!groups || !groups.count()){
            return [];
        }
        const partsList = [];
        function trimParts(groups) {
            groups.forEach(group => {
                const type = group.get('type'),
                    id = group.get('id'),
                    code = group.get('code'),
                    subGroups = group.get('subGroups');
               if(type == 'part'){
                    partsList.push({
                        key: id,
                        name: code
                    });
                    return;
                }
                if(subGroups){
                    trimParts(subGroups);
                }
            });
        }
        trimParts(groups);
        return partsList;
    }

    listMetricsRequest(){
        const {setError,lang} = this.props;
        const {dimensionIds,sampleForm,chartType,isShowNullValue} = this.state;
        if(!dimensionIds || !dimensionIds.length){
            message.error(lang.noPointSelect);
            return;
        }
        const options = {
            timeFrom: sampleForm.timeFrom,
            timeTo: sampleForm.timeTo,
            codes: sampleForm.codes,
            limit: sampleForm.limit,
            dimensionIds: dimensionIds,
            includeDimensionStatistic: true
        };
        metricSetApi.getMetricSet(options).then(({request,body}) => {
            if(this.isMountedFlag){
                const chartSet = {
                    chartType: chartType,
                    isShowNullValue: isShowNullValue,
                    type: 'tendency',
                    tooltip: true
                };
                this.setState({
                    chartSet: chartSet,
                    metricSet: body.metricSet,
                });
            }
        }).catch(err => {
            if(this.isMountedFlag){
                setError(err);
            }
        });
    }

    getHistogramDataRequest(){
        const {lang} = this.props;
        const {sampleForm,dimensionIds} = this.state;
        if(!dimensionIds || !dimensionIds.length){
            message.error(lang.noPointSelect);
            return;
        }
        const options = {
            timeFrom: sampleForm.timeFrom,
            timeTo: sampleForm.timeTo,
            codes: sampleForm.codes,
            limit: sampleForm.limit,
            dimensionId: dimensionIds[0]
        };
        histogramApi.getHistogramData(options).then(({response, body}) => {
            if(this.isMountedFlag){
                const chartSet = {
                    type: 'histogram',
                    tooltip: true
                };
                this.setState({
                    chartSet: chartSet,
                    metricSet: body.histogram,
                });
            }
        }).catch(err => {
            if(this.isMountedFlag){
                this.props.setError(err);
            }
        });
    }

    getControlChartsDataRequest(){
        const {lang} = this.props;
        const {sampleForm,dimensionIds,controlChartModes,subGroupCapacity} = this.state;
        if(!dimensionIds || !dimensionIds.length){
            message.error(lang.noPointSelect);
            return;
        }
        const options = {
            measuredAtFrom: sampleForm.timeFrom,
            measuredAtTo: sampleForm.timeTo,
            codes: sampleForm.codes,
            limit: sampleForm.limit,
            controlChartModes: controlChartModes,
            subGroupCapacity: subGroupCapacity,
            dimensionId: dimensionIds[0]
        };
        controlChartApi.getControlChartsData(options).then(({response,body}) => {
            if(this.isMountedFlag){
                const chartSet = {
                    type: 'control',
                    tooltip: true
                };
                this.setState({
                    chartSet: chartSet,
                    metricSet: body.controlCharts,
                });
            }
        }).catch(err => {
            if(this.isMountedFlag){
                this.props.setError(err);
            }
        });
    }

    getMetricSetDataRequest(data){
        if(!data){
            return;
        }
        const {sampleForm} = this.state;
        const pointIds = [];
        const components = data.detail.components;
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
                const chartSet = {
                    type: 'skeleton',
                    backgroundImageBase64Data: backgroundImageBase64Data,
                    features: features,
                    deviationScaleTimes: deviationScaleTimes,
                    tooltip: true
                };
                this.setState({
                    chartSet: chartSet,
                    title: data.name,
                    metricSet: body.metricSet
                });
            }
        }).catch(err => {
            if(this.isMountedFlag){
                this.props.setError(err);
            }
        });
    }
}

export default reduxUtility.connectComponent({
    component: SetDescriptionChartModal,
    stateProps: [
        'lang',
        'groups'
    ],
    actionProps: [
        'setError'
    ]
});