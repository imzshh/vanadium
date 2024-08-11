/**
 * Created by benyue.liu on 2017/4/26.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import { InputNumber } from 'antd';

class SigmaFormBox extends Component {
    render() {
        const { lang, form, data } = this.props;
        const { getFieldDecorator } = form;
        let amountOfCycles = null,
            limit = null;
        if (data && data.category == 'Sigma') {
            const detail = data.detail || {};
            limit = detail.limit;
            amountOfCycles = detail.amountOfCycles;
        }
        return (
            <ul className="v-show-ul">
                <li>{lang.alarmLine}:</li>
                <li>
                    {getFieldDecorator('limit', { initialValue: limit || null })(<InputNumber min={0} max={100} />)}
                    {lang.times}sigma
                </li>
                <br />
                <li>{lang.samplesCount}:</li>
                <li>{getFieldDecorator('amountOfCycles', { initialValue: amountOfCycles || null })(<InputNumber min={0} />)}</li>
            </ul>
        );
    }
}

export default reduxUtility.connectComponent({
    component: SigmaFormBox,
    stateProps: ['lang'],
    actionProps: [],
});
