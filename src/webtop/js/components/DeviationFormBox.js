/**
 * Created by Administrator on 2016-7-14.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Input,InputNumber,Select,Checkbox,Radio,message} from 'antd';

const RadioGroup = Radio.Group;
const Option = Select.Option;

class DeviationFormBox extends Component {

    render(){
        const {lang,form,data} = this.props;
        const { getFieldProps } = form;
        const radioStyle = {
            height: '30px',
            lineHeight: '30px',
            marginRight: '0px'
        };
        const inputStyle = {
            margin: '5px 5px'
        };
        let upperLimit = null,upperLimitCode = 'UT',lowerLimitCode = 'LT',lowerLimit = null,repetition = 'once',connection = null,consecutive = null,subConsecutive = null;
        if(data && data.category == 'deviation'){
            if(data.upperLimit){
                upperLimit = data.upperLimit;
            }
            if(data.lowerLimit){
                lowerLimit = data.lowerLimit;
            }
            if(data.upperLimitCode){
                upperLimitCode = data.upperLimitCode;
            }
            if(data.lowerLimitCode){
                lowerLimitCode = data.lowerLimitCode;
            }
            if(data.recurrence == data.backtracking && data.backtracking == 1){
                repetition = 'once';
            }else if(data.recurrence == data.backtracking && data.backtracking > 1){
                repetition = 'connection';
                if(data.backtracking){
                    connection = data.backtracking
                }
            }else if(data.recurrence < data.backtracking && data.backtracking > 1){
                repetition = 'consecutive';
                if(data.backtracking){
                    consecutive = data.backtracking;
                }
                if(data.recurrence){
                    subConsecutive = data.recurrence;
                }
            }
        }

        let repetitionValue = form.getFieldValue('repetition');
        if(!repetitionValue){
            repetitionValue = repetition;
        }
        let connectionDisabled = false,consecutiveDisabled = false;
        if(repetitionValue == 'once'){
            connectionDisabled = true;
            consecutiveDisabled = true;
        }else if(repetitionValue == 'connection'){
            consecutiveDisabled = true;
        }else if(repetitionValue == 'consecutive'){
            connectionDisabled = true;
        }

        let upperLimitDisabled = true,lowerLimitDisabled = true;
        let alarmLowerKey = form.getFieldValue('lowerLimitCode');
        if(alarmLowerKey == undefined){
            alarmLowerKey = lowerLimitCode;
        }
        let alarmUpperKey = form.getFieldValue('upperLimitCode');
        if(alarmUpperKey == undefined){
            alarmUpperKey = upperLimitCode;
        }
        if(alarmUpperKey == null || alarmUpperKey == 'null'){
            upperLimitDisabled = false;
        }
        if(alarmLowerKey == null || alarmLowerKey == 'null'){
            lowerLimitDisabled = false;
        }

        return (
            <ul className='v-show-ul'>
                <li>{lang.alarmUpper}</li>
                <li>
                    <Select style={{width: 100}} {...getFieldProps('upperLimitCode',{initialValue: upperLimitCode})}>
                        <Option key='UT' value='UT'>UT</Option>
                        <Option key='US' value='US'>US</Option>
                        <Option key='UR' value='UR'>UR</Option>
                        <Option key={null} value={null}>{lang.userDefined}</Option>
                    </Select>
                </li>
                <li><InputNumber step={0.1} {...getFieldProps('upperLimit',{initialValue: upperLimit})} disabled={upperLimitDisabled}/></li><br/>
                <li>{lang.alarmLower}</li>
                <li>
                    <Select style={{width: 100}} {...getFieldProps('lowerLimitCode',{initialValue: lowerLimitCode})}>
                        <Option key='LT' value='LT'>LT</Option>
                        <Option key='LS' value='LS'>LS</Option>
                        <Option key='LR' value='LR'>LR</Option>
                        <Option key={null} value={null}>{lang.userDefined}</Option>
                    </Select>
                </li>
                <li><InputNumber step={0.1} {...getFieldProps('lowerLimit',{initialValue: lowerLimit})} disabled={lowerLimitDisabled}/></li><br/>
                <li className='v-font-ver-top'>{lang.repetition}:</li>
                <li>
                    <RadioGroup {...getFieldProps('repetition',{initialValue: repetition})}>
                        <Radio style={radioStyle} key='once' value='once'>{lang.once}{lang.trigger}{lang.immediate}{lang.warn}</Radio><br/>
                        <Radio style={radioStyle} key='connection' value='connection'>{lang.continuous}{lang.trigger}</Radio><InputNumber min={0} style={inputStyle}
                        disabled={connectionDisabled} {...getFieldProps('connection',{initialValue: connection})}/>{lang.frequency}{lang.immediate}{lang.warn}<br/>
                        <Radio style={radioStyle} key='consecutive' value='consecutive'>{lang.continuous}</Radio><InputNumber min={0} style={inputStyle}
                        disabled={consecutiveDisabled} {...getFieldProps('consecutive',{initialValue: consecutive})}/>{lang.frequency}{lang.in}，{lang.trigger}
                        <InputNumber min={0} style={inputStyle} disabled={consecutiveDisabled} {...getFieldProps('subConsecutive',{initialValue: subConsecutive})}/>{lang.frequency}{lang.immediate}{lang.warn}
                    </RadioGroup>
                </li>
            </ul>
        )
    }
}

export default reduxUtility.connectComponent({
    component: DeviationFormBox,
    stateProps: [
        'lang'
    ],
    actionProps: []
});