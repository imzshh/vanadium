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
            upperLimit = data.upperLimit;
            lowerLimit = data.lowerLimit;
            upperLimitCode = data.upperLimitCode;
            lowerLimitCode = data.lowerLimitCode;
            if(data.recurrence == data.backtracking && data.backtracking == 1){
                repetition = 'once';
            }else if(data.recurrence == data.backtracking && data.backtracking > 1){
                repetition = 'connection';
                connection = data.backtracking
            }else if(data.recurrence < data.backtracking && data.backtracking > 1){
                repetition = 'consecutive';
                consecutive = data.backtracking;
                subConsecutive = data.recurrence;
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
                        <Option key={null} value={null}>自定义</Option>
                    </Select>
                </li>
                <li><InputNumber step={0.1} {...getFieldProps('upperLimit',{initialValue: upperLimit})} disabled={upperLimitDisabled}/></li><br/>
                <li>{lang.alarmLower}</li>
                <li>
                    <Select style={{width: 100}} {...getFieldProps('lowerLimitCode',{initialValue: lowerLimitCode})}>
                        <Option key='LT' value='LT'>LT</Option>
                        <Option key='LS' value='LS'>LS</Option>
                        <Option key='LR' value='LR'>LR</Option>
                        <Option key={null} value={null}>自定义</Option>
                    </Select>
                </li>
                <li><InputNumber step={0.1} {...getFieldProps('lowerLimit',{initialValue: lowerLimit})} disabled={lowerLimitDisabled}/></li><br/>
                <li className='v-font-ver-top'>{lang.repetition}:</li>
                <li>
                    <RadioGroup {...getFieldProps('repetition',{initialValue: repetition})}>
                        <Radio style={radioStyle} key='once' value='once'>单次触发即提醒</Radio><br/>
                        <Radio style={radioStyle} key='connection' value='connection'>连续触发</Radio><InputNumber min={0} style={inputStyle}
                        disabled={connectionDisabled} {...getFieldProps('connection',{initialValue: connection})}/>次即提醒<br/>
                        <Radio style={radioStyle} key='consecutive' value='consecutive'>连续</Radio><InputNumber min={0} style={inputStyle}
                        disabled={consecutiveDisabled} {...getFieldProps('consecutive',{initialValue: consecutive})}/>次中，触发
                        <InputNumber min={0} style={inputStyle} disabled={consecutiveDisabled} {...getFieldProps('subConsecutive',{initialValue: subConsecutive})}/>次即提醒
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