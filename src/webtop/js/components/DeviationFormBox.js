/**
 * Created by Administrator on 2016-7-14.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtopUtility from '../utilities/webtopUtility';
import { Input, InputNumber, Select, Checkbox, Radio, message } from 'antd';

const RadioGroup = Radio.Group;
const Option = Select.Option;

class DeviationFormBox extends Component {
    render() {
        const { lang, form, data, appState } = this.props;
        const { getFieldDecorator } = form;
        const isLite = webtopUtility.isLiteApp(appState);
        const radioStyle = {
            height: '30px',
            lineHeight: '30px',
            marginRight: '0px',
        };
        const inputStyle = {
            margin: '5px 5px',
        };
        let upperLimit = null,
            upperLimitCode = 'UR',
            lowerLimitCode = 'LR',
            lowerLimit = null,
            repeatability = 'once',
            alwaysValue = null,
            probableValue = null,
            subProbableValue = null;
        if (data && data.category == 'deviation') {
            const detail = data.detail || {};
            if (detail.upperLimit) {
                upperLimit = detail.upperLimit;
            }
            if (detail.lowerLimit) {
                lowerLimit = detail.lowerLimit;
            }
            if (detail.upperLimitCode) {
                upperLimitCode = detail.upperLimitCode;
            }
            if (detail.lowerLimitCode) {
                lowerLimitCode = detail.lowerLimitCode;
            }
            if (detail.recurrence == detail.backtracking && detail.backtracking == 1) {
                repeatability = 'once';
            } else if (detail.recurrence == detail.backtracking && detail.backtracking > 1) {
                repeatability = 'always';
                if (detail.backtracking) {
                    alwaysValue = detail.backtracking;
                }
            } else if (detail.recurrence < detail.backtracking && detail.backtracking > 1) {
                repeatability = 'probable';
                if (detail.backtracking) {
                    probableValue = detail.backtracking;
                }
                if (detail.recurrence) {
                    subProbableValue = detail.recurrence;
                }
            }
        }

        let repeatabilityValue = form.getFieldValue('repeatability');
        if (!repeatabilityValue) {
            repeatabilityValue = repeatability;
        }
        let connectionDisabled = false,
            consecutiveDisabled = false;
        if (repeatabilityValue == 'once') {
            connectionDisabled = true;
            consecutiveDisabled = true;
        } else if (repeatabilityValue == 'always') {
            consecutiveDisabled = true;
        } else if (repeatabilityValue == 'probable') {
            connectionDisabled = true;
        }

        let upperLimitDisabled = true,
            lowerLimitDisabled = true;
        let alarmLowerKey = form.getFieldValue('lowerLimitCode');
        if (alarmLowerKey === undefined) {
            alarmLowerKey = lowerLimitCode;
        }
        let alarmUpperKey = form.getFieldValue('upperLimitCode');
        if (alarmUpperKey === undefined) {
            alarmUpperKey = upperLimitCode;
        }
        if (alarmUpperKey == null || alarmUpperKey == 'null') {
            upperLimitDisabled = false;
        }
        if (alarmLowerKey == null || alarmLowerKey == 'null') {
            lowerLimitDisabled = false;
        }

        return (
            <ul className="v-show-ul">
                <li>{lang.alarmUpper}</li>
                <li>
                    {getFieldDecorator('upperLimitCode', { initialValue: upperLimitCode })(
                        <Select style={{ width: 100 }}>
                            <Option key="UT" value="UT">
                                UT
                            </Option>
                            <Option key="US" value="US">
                                US
                            </Option>
                            <Option key="UR" value="UR">
                                UR
                            </Option>
                            <Option key={null} value={null}>
                                {lang.userDefined}
                            </Option>
                        </Select>,
                    )}
                </li>
                <li>{getFieldDecorator('upperLimit', { initialValue: upperLimit })(<InputNumber step={0.1} disabled={upperLimitDisabled} />)}</li>
                <br />
                <li>{lang.alarmLower}</li>
                <li>
                    {getFieldDecorator('lowerLimitCode', { initialValue: lowerLimitCode })(
                        <Select style={{ width: 100 }}>
                            <Option key="LT" value="LT">
                                LT
                            </Option>
                            <Option key="LS" value="LS">
                                LS
                            </Option>
                            <Option key="LR" value="LR">
                                LR
                            </Option>
                            <Option key={null} value={null}>
                                {lang.userDefined}
                            </Option>
                        </Select>,
                    )}
                </li>
                <li>{getFieldDecorator('lowerLimit', { initialValue: lowerLimit })(<InputNumber step={0.1} disabled={lowerLimitDisabled} />)}</li>
                <br />
                <li className="v-font-ver-top">{lang.repeatability}:</li>
                <li>
                    {getFieldDecorator('repeatability', { initialValue: repeatability })(
                        isLite ? (
                            <RadioGroup>
                                <Radio style={radioStyle} key="once" value="once">
                                    {lang.once}
                                    {lang.trigger}
                                    {lang.immediate}
                                    {lang.warn}
                                </Radio>
                                <br />
                            </RadioGroup>
                        ) : (
                            <RadioGroup>
                                <Radio style={radioStyle} key="once" value="once">
                                    {lang.once}
                                    {lang.trigger}
                                    {lang.immediate}
                                    {lang.warn}
                                </Radio>
                                <br />
                                <Radio style={radioStyle} key="always" value="always">
                                    {lang.continuous}
                                    {lang.trigger}
                                </Radio>
                                {getFieldDecorator('always', { initialValue: alwaysValue })(
                                    <InputNumber min={0} style={inputStyle} disabled={connectionDisabled} />,
                                )}
                                {lang.frequency}
                                {lang.immediate}
                                {lang.warn}
                                <br />
                                <Radio style={radioStyle} key="probable" value="probable">
                                    {lang.continuous}
                                </Radio>
                                {getFieldDecorator('probable', { initialValue: probableValue })(
                                    <InputNumber min={0} style={inputStyle} disabled={consecutiveDisabled} />,
                                )}
                                {lang.frequency}
                                {lang.in}，{lang.trigger}
                                {getFieldDecorator('subProbable', { initialValue: subProbableValue })(
                                    <InputNumber min={0} style={inputStyle} disabled={consecutiveDisabled} />,
                                )}
                                {lang.frequency}
                                {lang.immediate}
                                {lang.warn}
                            </RadioGroup>
                        ),
                    )}
                </li>
            </ul>
        );
    }
}

export default reduxUtility.connectComponent({
    component: DeviationFormBox,
    stateProps: ['lang', 'appState'],
    actionProps: [],
});
