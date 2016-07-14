/**
 * Created by Administrator on 2016-7-14.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {InputNumber,Radio} from 'antd';

const RadioGroup = Radio.Group;

class CentreLineFormBox extends Component {

    render(){
        const {lang,form,data} = this.props;
        const { getFieldProps } = form;
        let groupBy = '',limit = '',capacityOfGroup = '',groupMethod = '',periodType = '';
        if(data){
            limit = data.limit;
            groupBy = data.groupBy;
            capacityOfGroup = data.capacityOfGroup;
            groupMethod = data.groupMethod;
            periodType = data.periodType;
        }
        const radioNavStyle = {
            height: '30px',
            lineHeight: '30px'
        };
        let groupType = form.getFieldValue('groupBy');
        let amountDisabled = false,periodDisabled = false;
        if(groupType == 'amount'){
            periodDisabled = true;
        }else if(groupType == 'period'){
            amountDisabled = true;
        }
        return (
            <ul className='v-show-ul'>
                <li>
                    <RadioGroup {...getFieldProps('groupBy',{initialValue: groupBy})}>
                        <Radio style={radioNavStyle} key='amount' value='amount'>{lang.bySample}</Radio>
                        <Radio style={radioNavStyle} key='period' value='period'>{lang.byTime}</Radio>
                    </RadioGroup>
                </li><br/>
                <li>{lang.alarmValue}:</li>
                <li><InputNumber min={0} {...getFieldProps('limit',{initialValue: limit})}/></li><br/>
                <li>{lang.samplesCount}:</li>
                <li><InputNumber min={0} {...getFieldProps('capacityOfGroup',{initialValue: capacityOfGroup})} disabled={amountDisabled}/></li><br/>
                <li>{lang.calculateType}:</li>
                <li>
                    <RadioGroup {...getFieldProps('groupMethod',{initialValue: groupMethod})} disabled={amountDisabled}>
                        <Radio style={radioNavStyle} key='moving' value='moving'>{lang.calculateOfMove}</Radio>
                        <Radio style={radioNavStyle} key='segmented' value='segmented'>{lang.sectionalizedCalculate}</Radio>
                    </RadioGroup>
                </li><br/>
                <li>{lang.cycleOfStatistic}:</li>
                <li>
                    <RadioGroup {...getFieldProps('periodType',{initialValue: periodType})} disabled={periodDisabled}>
                        <Radio style={radioNavStyle} key='hour' value='hour'>{lang.hourly}</Radio>
                        <Radio style={radioNavStyle} key='day' value='day'>{lang.daily}</Radio>
                        <Radio style={radioNavStyle} key='week' value='week'>{lang.weekly}</Radio>
                        <Radio style={radioNavStyle} key='month' value='month'>{lang.monthly}</Radio>
                        <Radio style={radioNavStyle} key='shift' value='shift'>{lang.shift}</Radio>
                    </RadioGroup>
                </li>
            </ul>
        )
    }
}

export default reduxUtility.connectComponent({
    component: CentreLineFormBox,
    stateProps: [
        'lang'
    ],
    actionProps: []
});