/**
 * Created by Administrator on 2016-7-14.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import { InputNumber, Radio } from 'antd';

const RadioGroup = Radio.Group;

class CentreLineFormBox extends Component {
    render() {
        const { lang, form, data } = this.props;
        const { getFieldDecorator } = form;
        let groupBy = 'amount',
            limit = null,
            capacityOfGroup = null,
            groupMethod = '',
            periodType = '';
        if (data && data.category == 'average') {
            const detail = data.detail || {};
            limit = detail.limit;
            groupBy = detail.groupBy;
            capacityOfGroup = detail.capacityOfGroup;
            groupMethod = detail.groupMethod;
            periodType = detail.periodType;
        }
        const radioNavStyle = {
            height: '30px',
            lineHeight: '30px',
        };
        let groupType = form.getFieldValue('groupBy');
        let amountShow = '',
            periodShow = '';
        if (!groupType) {
            groupType = groupBy;
        }
        if (groupType == 'amount') {
            periodShow = 'v-hide';
        } else if (groupType == 'period') {
            amountShow = 'v-hide';
        }

        return (
            <ul className="v-show-ul">
                <li>
                    {getFieldDecorator('groupBy', { initialValue: groupBy || 'amount' })(
                        <RadioGroup>
                            <Radio style={radioNavStyle} key="amount" value="amount">
                                {lang.bySample}
                            </Radio>
                            <Radio style={radioNavStyle} key="period" value="period">
                                {lang.byTime}
                            </Radio>
                        </RadioGroup>,
                    )}
                </li>
                <br />
                <li>{lang.alarmValue}:</li>
                <li>{getFieldDecorator('limit', { initialValue: limit || null })(<InputNumber min={0} />)}</li>
                <br />
                <li className={amountShow}>{lang.samplesCount}:</li>
                <li className={amountShow}>{getFieldDecorator('capacityOfGroup', { initialValue: capacityOfGroup || null })(<InputNumber min={0} />)}</li>
                <br className={amountShow} />
                <li className={amountShow}>{lang.calculateType}:</li>
                <li className={amountShow}>
                    {getFieldDecorator('groupMethod', { initialValue: groupMethod || '' })(
                        <RadioGroup>
                            <Radio style={radioNavStyle} key="moving" value="moving">
                                {lang.calculateOfMove}
                            </Radio>
                            <Radio style={radioNavStyle} key="segmented" value="segmented">
                                {lang.sectionalizedCalculate}
                            </Radio>
                        </RadioGroup>,
                    )}
                </li>
                <br className={amountShow} />
                <li className={periodShow}>{lang.cycleOfStatistic}:</li>
                <li className={periodShow}>
                    {getFieldDecorator('periodType', { initialValue: periodType || '' })(
                        <RadioGroup>
                            <Radio style={radioNavStyle} key="hour" value="hour">
                                {lang.hourly}
                            </Radio>
                            <Radio style={radioNavStyle} key="day" value="day">
                                {lang.daily}
                            </Radio>
                            <Radio style={radioNavStyle} key="week" value="week">
                                {lang.weekly}
                            </Radio>
                            <Radio style={radioNavStyle} key="month" value="month">
                                {lang.monthly}
                            </Radio>
                            <Radio style={radioNavStyle} key="shift" value="shift">
                                {lang.shift}
                            </Radio>
                        </RadioGroup>,
                    )}
                </li>
            </ul>
        );
    }
}

export default reduxUtility.connectComponent({
    component: CentreLineFormBox,
    stateProps: ['lang'],
    actionProps: [],
});
