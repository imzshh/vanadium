/**
 * Created by Administrator on 2016-7-14.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import { InputNumber } from 'antd';

class DistributionFormBox extends Component {
    render() {
        const { lang, form, data } = this.props;
        const { getFieldDecorator } = form;
        let limit = null,
            amountOfCycles = null;
        if (data && data.category == 'distribution') {
            const detail = data.detail || {};
            limit = detail.limit && detail.limit * 100;
            amountOfCycles = detail.amountOfCycles;
        }
        return (
            <ul className="v-show-ul">
                <li>{lang.percentage}:</li>
                <li>{getFieldDecorator('limit', { initialValue: limit || null })(<InputNumber min={0} max={100} />)}</li>
                <li>%</li>
                <br />
                <li>{lang.samplesCount}:</li>
                <li>{getFieldDecorator('amountOfCycles', { initialValue: amountOfCycles || null })(<InputNumber min={0} />)}</li>
            </ul>
        );
    }
}

export default reduxUtility.connectComponent({
    component: DistributionFormBox,
    stateProps: ['lang'],
    actionProps: [],
});
