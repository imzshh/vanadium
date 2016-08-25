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
        let groupBy = 'amount',limit = null,capacityOfGroup = null,groupMethod = '',periodType = '';
        if(data && data.category == 'average'){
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
        let amountShow = '',periodShow = '';
        if(!groupType){
            groupType = groupBy;
        }
        if(groupType == 'amount'){
            periodShow = 'v-hide';
        }else if(groupType == 'period'){
            amountShow = 'v-hide';
        }

        return (
            <ul className='v-show-ul'>
                <li>
                    <RadioGroup {...getFieldProps('groupBy',{initialValue: groupBy || 'amount'})}>
                        <Radio style={radioNavStyle} key='amount' value='amount'>{lang.bySample}</Radio>
                        <Radio style={radioNavStyle} key='period' value='period'>{lang.byTime}</Radio>
                    </RadioGroup>
                </li><br/>
                <li>{lang.alarmValue}:</li>
                <li><InputNumber min={0} {...getFieldProps('limit',{initialValue: limit || null})}/></li><br/>
                <li className={amountShow}>{lang.samplesCount}:</li>
                <li className={amountShow}><InputNumber min={0} {...getFieldProps('capacityOfGroup',{initialValue: capacityOfGroup || null})}/></li><br className={amountShow}/>
                <li className={amountShow}>{lang.calculateType}:</li>
                <li className={amountShow}>
                    <RadioGroup {...getFieldProps('groupMethod',{initialValue: groupMethod || ''})}>
                        <Radio style={radioNavStyle} key='moving' value='moving'>{lang.calculateOfMove}</Radio>
                        <Radio style={radioNavStyle} key='segmented' value='segmented'>{lang.sectionalizedCalculate}</Radio>
                    </RadioGroup>
                </li><br className={amountShow}/>
                <li className={periodShow}>{lang.cycleOfStatistic}:</li>
                <li className={periodShow}>
                    <RadioGroup {...getFieldProps('periodType',{initialValue: periodType || ''})}>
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