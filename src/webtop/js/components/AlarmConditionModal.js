/**
 * Created by Administrator on 2016-7-8.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Card,Modal,Form,Radio} from 'antd';

const RadioGroup = Radio.Group;

import DeviationFormBox from '../components/DeviationFormBox';
import DistributionFormBox from '../components/DistributionFormBox';
import SixSigmaFormBox from '../components/SixSigmaFormBox';
import CentreLineFormBox from '../components/CentreLineFormBox';
import ProcessControlFormBox from '../components/ProcessControlFormBox';

class AlarmConditionModal extends Component {

    constructor(props){
        super(props);
        this.state = {
            alarmItemValue: 'deviation'
        }
    }

    render(){
        const {lang,visible,data} = this.props;
        const {alarmItemValue} = this.state;
        let settingFormHtml = '';
        const radioNavStyle = {
            height: '30px',
            lineHeight: '30px'
        };
        if(alarmItemValue == 'deviation'){
            settingFormHtml = <DeviationFormBox form={this.props.form} data={data}></DeviationFormBox>;
        }else if(alarmItemValue == 'distribution'){
            settingFormHtml = <DistributionFormBox form={this.props.form} data={data}></DistributionFormBox>;
        }else if(alarmItemValue == 'sixSigma'){
            settingFormHtml = <SixSigmaFormBox form={this.props.form} data={data}></SixSigmaFormBox>;
        }else if(alarmItemValue == 'average'){
            settingFormHtml = <CentreLineFormBox form={this.props.form} data={data}></CentreLineFormBox>;
        }else if(alarmItemValue == 'processControl'){
            settingFormHtml = <ProcessControlFormBox form={this.props.form} data={data}></ProcessControlFormBox>;
        }
        return (
            <Modal title={lang.alarmSetting} onOk={this.handleOk.bind(this)} onCancel={this.handleCancel.bind(this)} visible={visible} width={800}>
                <div className="v-modal-body-padding">
                    <RadioGroup value={alarmItemValue} onChange={this.handleAlarmItemChange.bind(this)}>
                        <Radio style={radioNavStyle} key='deviation' value='deviation'>{lang.deviationAlarm}</Radio>
                        <Radio style={radioNavStyle} key='distribution' value='distribution'>{lang.percentageAlarm}</Radio>
                        <Radio style={radioNavStyle} key='sixSigma' value='sixSigma'>{lang.sixSigmaAlarm}</Radio>
                        <Radio style={radioNavStyle} key='average' value='average'>{lang.centreLineAlarm}</Radio>
                        <Radio style={radioNavStyle} key='processControl' value='processControl'>{lang.processControlAlarm}</Radio>
                    </RadioGroup>
                    <Card>
                        <Form>
                            {settingFormHtml}
                        </Form>
                    </Card>
                </div>
            </Modal>
        )
    }

    componentWillMount(){
        const {data} = this.props;
        if(data){
            this.setState({
                alarmItemValue: data.category
            });
        }
    }

    componentWillReceiveProps(nextProps){
        if(nextProps.data != this.props.data){
            nextProps.data && this.setState({
                alarmItemValue: nextProps.data.category
            });
        }
    }

    handleAlarmItemChange(e){
        this.setState({
            alarmItemValue: e.target.value
        });
    }

    handleOk(){
        this.props.form.validateFields((errors, values) => {
            if(this.props.onChange){
                let data = this.getAlarmConditionData(values);
                this.props.onChange(data);
            }
        });
        if(this.props.onShowModal){
            this.props.onShowModal(false);
        }
    }

    handleCancel(){
        if(this.props.onShowModal){
            this.props.onShowModal(false);
        }
    }

    getAlarmConditionData(data){
        const {alarmItemValue} = this.state;
        if(alarmItemValue == 'deviation'){
            data = this.trimDeviationFormData(data);
        }else if(alarmItemValue == 'processControl'){
            data = this.trimProcessControlFormData(data);
        }else if(alarmItemValue == 'distribution'){
            data.limit = data.limit / 100;
        }
        return {data:data,category:alarmItemValue};
    }

    trimProcessControlFormData(data){
        let obj = {
            limitType: data.limitType,
            lowerLimit: data.lowerLimit,
            upperLimit: data.upperLimit,
            controlMode: data.controlMode,
            amountOfGroups: data.amountOfGroups,
            capacityOfGroup: data.capacityOfGroup,
            controlSetting: {
                outOfStd: {
                    limit:data.limit,
                    checked: data.outOfStd
                },
                oneSide: {
                    backtracking:data.oneSideBacktracking,
                    checked: data.oneSide
                },
                monotonic: {
                    backtracking:data.monotonicBacktracking,
                    checked: data.monotonic
                },
                alternate: {
                    backtracking:data.alternateBacktracking,
                    checked: data.alternate
                },
                oneSideAndOutOfTwoStd: {
                    recurrence: data.oneSideAndOutOfTwoStdRecurrence,
                    backtracking: data.oneSideAndOutOfTwoStdBacktracking,
                    checked: data.oneSideAndOutOfTwoStd
                },
                oneSideAndOutOfOneStd: {
                    recurrence: data.oneSideAndOutOfOneStdRecurrence,
                    backtracking: data.oneSideAndOutOfOneStdBacktracking,
                    checked: data.oneSideAndOutOfOneStd
                },
                inOneStd: {
                    recurrence: data.inOneStdRecurrence,
                    checked: data.inOneStd
                },
                outOfOneStd: {
                    recurrence: data.outOfOneStdRecurrence,
                    checked: data.outOfOneStd
                }
            }
        };
        return obj;
    }

    trimDeviationFormData(data){
        let obj = {
            upperLimitCode: data.upperLimitCode,
            lowerLimitCode: data.lowerLimitCode,
            repetition: data.repetition
        };
        if(!data.upperLimitCode || data.upperLimitCode == 'null'){
            obj.upperLimit = data.upperLimit;
        }
        if(!data.lowerLimitCode || data.lowerLimitCode == 'null'){
            obj.lowerLimit = data.lowerLimit;
        }
        if(data.repetition == 'once'){
            obj.recurrence = 1;
            obj.backtracking = 1;
        }else if(data.repetition == 'connection'){
            obj.recurrence = data.connection;
            obj.backtracking = data.connection;
        }else if(data.repetition == 'consecutive'){
            obj.recurrence = data.subConsecutive;
            obj.backtracking = data.consecutive;
        }
        return obj;
    }
}

export default reduxUtility.connectComponent({
    component: AlarmConditionModal,
    stateProps: [
        'lang'
    ],
    actionProps: []
});