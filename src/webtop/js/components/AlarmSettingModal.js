/**
 * Created by Administrator on 2016-7-8.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Menu,Input,InputNumber,Card,Modal,Form,Table,Select,Checkbox,Radio,Row,Col,message} from 'antd';

const RadioGroup = Radio.Group;

class AlarmSettingModal extends Component {

    constructor(props){
        super(props);
        this.state = {
            alarmItemValue: 'deviation'
        }
    }

    render(){
        const {lang,visible} = this.props;
        const {alarmItemValue} = this.state;
        let deviationUlClass = 'v-hide-ul',percentageUlClass = 'v-hide-ul',sixSigmaUlClass = 'v-hide-ul',
            centreLineUlClass = 'v-hide-ul',flowUlClass = 'v-hide-ul';
        const radioStyle = {
            height: '30px',
            lineHeight: '30px'
        };
        if(alarmItemValue == 'deviation'){
            deviationUlClass = 'v-show-ul';
        }else if(alarmItemValue == 'percentage'){
            percentageUlClass = 'v-show-ul';
        }else if(alarmItemValue == 'sixSigma'){
            sixSigmaUlClass = 'v-show-ul';
        }else if(alarmItemValue == 'centreLine'){
            centreLineUlClass = 'v-show-ul';
        }else if(alarmItemValue == 'flow'){
            flowUlClass = '';
        }
        return (
            <Modal title={lang.alarmSetting} onOk={this.handleOk.bind(this)} onCancel={this.handleCancel.bind(this)} visible={visible} width={800}>
                <Form form={this.props.form}>
                    <RadioGroup value={alarmItemValue} onChange={this.handleAlarmItemChange.bind(this)}>
                        <Radio style={radioStyle} key='deviation' value='deviation'>{lang.deviationAlarm}</Radio>
                        <Radio style={radioStyle} key='percentage' value='percentage'>{lang.percentageAlarm}</Radio>
                        <Radio style={radioStyle} key='sixSigma' value='sixSigma'>{lang.sixSigmaAlarm}</Radio>
                        <Radio style={radioStyle} key='centreLine' value='centreLine'>{lang.centreLineAlarm}</Radio>
                        <Radio style={radioStyle} key='flow' value='flow'>{lang.flowAlarm}</Radio>
                    </RadioGroup>
                </Form>
                <Card className='v-alarm-setting-card'>
                    <ul className={deviationUlClass}>
                        <li>{lang.alarmUpper}</li>
                        <li><Select style={{width: 100}}></Select></li>
                        <li><InputNumber/></li><br/>
                        <li>{lang.alarmLower}</li>
                        <li><Select style={{width: 100}}></Select></li>
                        <li><InputNumber/></li><br/>
                        <li className='v-font-ver-top'>{lang.repetition}:</li>
                        <li>
                            <RadioGroup onChange={this.handleRepetitionValueChange.bind(this)}>
                                <Radio style={radioStyle} key='once' value='once'>单次触发即提醒</Radio><br/>
                                <Radio style={radioStyle} key='connection' value='connection'>联系触发</Radio><InputNumber min={0} style={{margin:'5px 5px'}}/>次即提醒<br/>
                                <Radio style={radioStyle} key='consecutive' value='consecutive'>连续</Radio><InputNumber min={0} style={{margin:'5px 5px'}}/>次中，触发<InputNumber min={0} style={{margin:'5px 5px'}}/>次即提醒
                            </RadioGroup>
                        </li>
                    </ul>
                    <ul className={percentageUlClass}>
                        <li><InputNumber min={0} max={100}/></li>
                        <li>%</li><br/>
                        <li>{lang.samplesCount}:</li>
                        <li><InputNumber min={0}/></li>
                    </ul>
                    <ul className={sixSigmaUlClass}>
                        <li><InputNumber min={0} max={100}/></li>
                        <li>{lang.times}sigma</li><br/>
                        <li>{lang.samplesCount}:</li>
                        <li><InputNumber min={0}/></li>
                    </ul>
                    <ul className={centreLineUlClass}>
                        <li>
                            <RadioGroup onChange={this.handleCentreLineChange.bind(this)}>
                                <Radio style={radioStyle} key='sample' value='sample'>{lang.bySample}</Radio>
                                <Radio style={radioStyle} key='time' value='time'>{lang.byTime}</Radio>
                            </RadioGroup>
                        </li><br/>
                        <li>
                            <ul className='v-show-ul'>
                                <li>{lang.alarmValue}:</li>
                                <li><InputNumber min={0}/></li><br/>
                                <li>{lang.samplesCount}:</li>
                                <li><InputNumber min={0}/></li><br/>
                                <li>{lang.calculateType}:</li>
                                <li>
                                    <RadioGroup onChange={this.handleCalculateTypeChange.bind(this)}>
                                        <Radio style={radioStyle} key='move' value='move'>{lang.calculateOfMove}</Radio>
                                        <Radio style={radioStyle} key='sectionalized' value='sectionalized'>{lang.sectionalizedCalculate}</Radio>
                                    </RadioGroup>
                                </li>
                            </ul>
                        </li>
                        <li>
                            <ul className='v-show-ul'>
                                <li>{lang.alarmValue}:</li>
                                <li><InputNumber min={0}/></li><br/>
                                <li>{lang.cycleOfStatistic}:</li>
                                <li>
                                    <RadioGroup onChange={this.handleCalculateTypeChange.bind(this)}>
                                        <Radio style={radioStyle} key='hourly' value='hourly'>{lang.hourly}</Radio>
                                        <Radio style={radioStyle} key='daily' value='daily'>{lang.daily}</Radio>
                                        <Radio style={radioStyle} key='weekly' value='weekly'>{lang.weekly}</Radio>
                                        <Radio style={radioStyle} key='monthly' value='monthly'>{lang.monthly}</Radio>
                                        <Radio style={radioStyle} key='shift' value='shift'>{lang.shift}</Radio>
                                    </RadioGroup>
                                </li>
                            </ul>
                        </li>
                    </ul>
                </Card>
            </Modal>
        )
    }

    handleAlarmItemChange(e){
        this.setState({
            alarmItemValue: e.target.value
        });
    }

    handleCentreLineChange(){

    }

    handleRepetitionValueChange(){

    }

    handleCalculateTypeChange(){

    }

    handleOk(){
        if(this.props.onShowModal){
            this.props.onShowModal(false);
        }
    }

    handleCancel(){
        if(this.props.onShowModal){
            this.props.onShowModal(false);
        }
    }
}

export default reduxUtility.connectComponent({
    component: AlarmSettingModal,
    stateProps: [
        'lang'
    ],
    actionProps: []
});