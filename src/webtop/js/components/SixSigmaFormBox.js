/**
 * Created by Administrator on 2016-7-14.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import { InputNumber } from 'antd';

class SixSigmaFormBox extends Component {
    render() {
        const { lang, form, data } = this.props;
        const { getFieldDecorator } = form;
        let amountOfCycles = null,
            limit = null;
        if (data && data.category == 'sixSigma') {
            const detail = data.detail || {};
            limit = detail.limit;
            amountOfCycles = detail.amountOfCycles;
        }
        return (
            <ul className="v-show-ul">
                <li style={{ marginLeft: '22px' }}>{lang.sixSigma}:</li>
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
    component: SixSigmaFormBox,
    stateProps: ['lang'],
    actionProps: [],
});
