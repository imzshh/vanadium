/**
 * Created by Administrator on 2016-7-14.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Input,InputNumber,Select,Checkbox,Radio,message} from 'antd';

const RadioGroup = Radio.Group;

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
        let upperLimit = '',lowerLimit = '',repetition = '',connection = '',consecutive = '',subConsecutive = '';
        if(data){
            upperLimit = data.upperLimit;
            lowerLimit = data.lowerLimit;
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
        let connectionDisabled = false,consecutiveDisabled = false;
        if(repetitionValue == 'once'){
            connectionDisabled = true;
            consecutiveDisabled = true;
        }else if(repetitionValue == 'connection'){
            consecutiveDisabled = true;
        }else if(repetitionValue == 'consecutive'){
            connectionDisabled = true;
        }

        return (
            <ul className='v-show-ul'>
                <li>{lang.alarmUpper}</li>
                <li><Select style={{width: 100}}></Select></li>
                <li><InputNumber {...getFieldProps('upperLimit',{initialValue: upperLimit})}/></li><br/>
                <li>{lang.alarmLower}</li>
                <li><Select style={{width: 100}}></Select></li>
                <li><InputNumber {...getFieldProps('lowerLimit',{initialValue: lowerLimit})}/></li><br/>
                <li className='v-font-ver-top'>{lang.repetition}:</li>
                <li>
                    <RadioGroup {...getFieldProps('repetition',{initialValue: repetition})}>
                        <Radio style={radioStyle} key='once' value='once'>单次触发即提醒</Radio><br/>
                        <Radio style={radioStyle} key='connection' value='connection'>联系触发</Radio><InputNumber min={0} style={inputStyle}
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