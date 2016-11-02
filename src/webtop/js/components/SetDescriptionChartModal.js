/**
 * Created by benyue.liu on 2016/11/2.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Modal,Button,Form,Select,Checkbox,Radio,Input,message} from 'antd';

const Option = Select.Option;
const RadioGroup = Radio.Group;
const RadioButton = Radio.Button;

import SelectPointsForm from './SelectPointsForm';
import SamplesSettingModal from './SamplesSettingModal';
import ChartDescriptionBox from '../components/ChartDescriptionBox';
import * as metricSetApi from '../apis/metricSetApi';

class SetDescriptionChartModal extends Component {

    constructor(props){
        super(props);
        this.state = {
            selectPointsModalVisible: false,
            sampleSetModalVisible: false,
            sampleForm:{
                timeFrom: undefined,
                timeTo: undefined,
                codes: '',
                limit: 50
            },
            chartType: 'line',
            isShowNullValue: false,
            dimensionIds: null,
            modelId: undefined,
            metricSet: null
        };
    }

    render(){
        const {lang,visible} = this.props;
        const {selectPointsModalVisible,sampleSetModalVisible,sampleForm,modelId,metricSet,chartType,isShowNullValue} = this.state;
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
        const chartSet = {
            chartType: chartType,
            isShowNullValue: isShowNullValue,
            tooltip: true
        };
        const titleHtml = <div>
            <div style={{display: 'inline-block'}}>
                <Select value={modelId} placeholder={lang.selectPart} onChange={this.handleSelectPartIdChange.bind(this)} style={{marginRight: '8px',width: '120px'}}>
                    {loopOption(parts)}
                </Select>
            </div>
            <div className="v-toolbar" style={{display: 'inline-block'}}>
                <Button onClick={this.handleShowSelectPointsModalClick.bind(this)}>{lang.pointSelect}</Button>
                <Button onClick={this.handleShowSetSampleModalClick.bind(this)}>{lang.sampleSet}</Button>
                <SelectPointsForm pointsVisible={selectPointsModalVisible} partId={modelId} onSelectPoints={this.handleSelectedPointsOk.bind(this)}
                                  onShowModal={this.handleShowOrHideSelectPointsModal.bind(this)} />
                <SamplesSettingModal title={lang.changeSamplesSetting} data={sampleForm} visible={sampleSetModalVisible} showContent={false}
                                     onQuery={this.handleGetSampleFormData.bind(this)} onShowModal={this.handleShowOrHideSampleSetModal.bind(this)}/>
            </div>
            <div style={{display: 'inline-block',marginLeft: '8px'}}>
                <RadioGroup value={chartType}
                            onChange={this.handleChartTypeChanged.bind(this)}>
                    <RadioButton key="line" value='line'>{lang.line}</RadioButton>
                    <RadioButton key="bar" value='bar'>{lang.bar}</RadioButton>
                </RadioGroup>
            </div>
            <div style={{display: 'inline-block',marginLeft: '8px'}}>
                <Checkbox defaultChecked={isShowNullValue}
                          onChange={this.handleShowNullValueChanged.bind(this)}>{lang.isShowNullValue}</Checkbox>
            </div>
        </div>;

        return (
            <Modal title={titleHtml} visible={visible} onOk={this.handleSettingChartOk.bind(this)} onCancel={this.handleSettingCancel.bind(this)} width="650px">
                <ChartDescriptionBox data={metricSet} chartSet={chartSet} animation={false}/>
            </Modal>
        )
    }

    componentDidMount(){
        this.isMountedFlag = true;
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    componentDidUpdate(nextProps,nextState){
        const {sampleForm,dimensionIds} = this.state;
        const isUpdateComponent = sampleForm != nextState.sampleForm ||
            dimensionIds != nextState.dimensionIds;
        if(isUpdateComponent){
            this.listMetricsRequest();
        }
    }

    handleChartTypeChanged(e) {
        this.setState({chartType: e.target.value});
    }

    handleShowNullValueChanged(e) {
        this.setState({isShowNullValue: e.target.checked});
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
        const {onChange,onShowModal} = this.props;
        const {metricSet,chartType,isShowNullValue} = this.state;
        if(onChange && metricSet){
            const chartSet = {chartType,isShowNullValue};
            onChange({metricSet,chartSet});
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
        const {dimensionIds,sampleForm} = this.state;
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
                this.setState({
                    metricSet: body.metricSet,
                });
            }
        }).catch(err => {
            if(this.isMountedFlag){
                setError(err);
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