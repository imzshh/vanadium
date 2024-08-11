/**
 * Created by Administrator on 2016-6-29.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import { Card, Form, Radio, DatePicker } from 'antd';
import moment from 'moment';

const RadioGroup = Radio.Group;
const FormItem = Form.Item;

class DateCondtionSettingCard extends Component {
    render() {
        const { lang, data } = this.props;
        const formItemLayout = {
            labelCol: { span: 7 },
            wrapperCol: { span: 16 },
        };
        const formItemLayoutNotLabel = {
            wrapperCol: { span: 16, offset: 7 },
        };
        let period = '2',
            periodDate = undefined;
        if (data) {
            if (data.period) {
                period = data.period;
            }
            if (data.periodDate) {
                periodDate = data.periodDate;
            }
        }
        const radioStyle = {
            display: 'block',
            height: '30px',
            lineHeight: '30px',
        };
        return (
            <Card title={lang.queryConditionByDate}>
                <Form horizontal>
                    <FormItem label={lang.dateSelect} {...formItemLayout}>
                        <DatePicker value={periodDate ? moment(periodDate, 'YYYY-MM-DD') : null} onChange={this.handleDateSelectChanged.bind(this)} />
                        <br />
                    </FormItem>
                    <FormItem {...formItemLayoutNotLabel}>
                        <RadioGroup value={period} onChange={this.handleDateDataSelectChanged.bind(this)}>
                            <Radio key="day" style={radioStyle} value="2">
                                {lang.selectCurrentDayData}{' '}
                            </Radio>
                            <Radio key="week" style={radioStyle} value="4">
                                {lang.selectCurrentWeekData}{' '}
                            </Radio>
                            <Radio key="month" style={radioStyle} value="8">
                                {lang.selectCurrentMonthData}{' '}
                            </Radio>
                        </RadioGroup>
                    </FormItem>
                </Form>
            </Card>
        );
    }

    handleDateSelectChanged(values) {
        let value = {
            key: 'periodDate',
            value: values ? values.format('YYYY-MM-DD') : values,
        };
        if (this.props.onChange) {
            this.props.onChange(value);
        }
    }

    handleDateDataSelectChanged(e) {
        let value = {
            key: 'period',
            value: e.target.value,
        };
        if (this.props.onChange) {
            this.props.onChange(value);
        }
    }
}

export default reduxUtility.connectComponent({
    component: DateCondtionSettingCard,
    stateProps: ['lang'],
    actionProps: [],
});
