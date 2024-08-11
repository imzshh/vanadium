/**
 * Created by Administrator on 2016/6/6 0006.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';

import { Radio } from 'antd';
const RadioGroup = Radio.Group;
const RadioButton = Radio.Button;

class ReportTimeTypeForm extends Component {
    render() {
        const { lang, value } = this.props;
        return (
            <RadioGroup value={value} onChange={this.handleChanged.bind(this)}>
                <RadioButton key="daily" value={2}>
                    {lang.daily}
                </RadioButton>
                <RadioButton key="weekly" value={4}>
                    {lang.weekly}
                </RadioButton>
                <RadioButton key="monthly" value={8}>
                    {lang.monthly}
                </RadioButton>
                <RadioButton key="any" value={16}>
                    {lang.anyTime}
                </RadioButton>
            </RadioGroup>
        );
    }

    shouldComponentUpdate(nextProps, nextState) {
        return this.props.value != nextProps.value;
    }

    handleChanged(e) {
        const { onChange } = this.props;
        onChange && onChange(e.target.value);
    }
}

export default reduxUtility.connectComponent({
    component: ReportTimeTypeForm,
    stateProps: ['lang'],
    actionProps: [],
});
