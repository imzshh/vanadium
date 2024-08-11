/**
 * Created by benyue.liu on 2016/11/9.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import DateTime from '../utilities/DateTime';

import ModalControl from './ModalControl';
import { Form, Modal, Radio, Select, DatePicker } from 'antd';
import moment from 'moment';

const RadioGroup = Radio.Group;
const RadioButton = Radio.Button;
const Option = Select.Option;

class TimeConditionSetFormModal extends Component {
    constructor(props) {
        super(props);
        this.state = {
            statisticPeriodType: '2',
            timeFrom: undefined,
            timeTo: undefined,
            subTimeFrom: undefined,
            subTimeTo: undefined,
            showType: '1',
        };
    }

    render() {
        const { lang, visible } = this.props;
        const { statisticPeriodType, showType, timeFrom, timeTo } = this.state;
        const formItemLayout = {
            labelCol: { span: 8 },
            wrapperCol: { span: 12 },
        };
        const dateFormat = 'YYYY-MM-DD';
        return (
            <ModalControl
                maskClosable={false}
                title={lang.timeConditionSet}
                visible={visible}
                onOk={this.handleSureFormData.bind(this)}
                onCancel={this.handleCancelModal.bind(this)}
            >
                <div className="v-modal-body-padding">
                    <Form horizontal>
                        <Form.Item {...formItemLayout} label={lang.reportType}>
                            <RadioGroup
                                value={statisticPeriodType ? statisticPeriodType + '' : statisticPeriodType}
                                onChange={this.handleTimeTypeChanged.bind(this)}
                            >
                                <RadioButton key="daily" value="2">
                                    {lang.daily}
                                </RadioButton>
                                <RadioButton key="weekly" value="4">
                                    {lang.weekly}
                                </RadioButton>
                                <RadioButton key="monthly" value="8">
                                    {lang.monthly}
                                </RadioButton>
                                <RadioButton key="any" value="16">
                                    {lang.anyTime}
                                </RadioButton>
                            </RadioGroup>
                        </Form.Item>
                        {statisticPeriodType == '16' ? (
                            <Form.Item {...formItemLayout} label={lang.beginTime}>
                                <DatePicker
                                    format={dateFormat}
                                    value={timeFrom ? moment(timeFrom, dateFormat) : null}
                                    onChange={this.handleStartTimeChange.bind(this)}
                                />
                            </Form.Item>
                        ) : (
                            ''
                        )}
                        {statisticPeriodType == '16' ? (
                            <Form.Item {...formItemLayout} label={lang.endTime}>
                                <DatePicker
                                    format={dateFormat}
                                    value={timeTo ? moment(timeTo, dateFormat) : null}
                                    onChange={this.handleEndTimeChange.bind(this)}
                                />
                            </Form.Item>
                        ) : (
                            ''
                        )}
                        {statisticPeriodType == '16' ? (
                            <Form.Item {...formItemLayout} label={lang.timeType}>
                                <Select value={showType ? showType + '' : showType} onChange={this.handleShowTypeChange.bind(this)}>
                                    <Option key="hourly" value="1">
                                        {lang.hourly}
                                    </Option>
                                    <Option key="daily" value="2">
                                        {lang.daily}
                                    </Option>
                                    <Option key="weekly" value="4">
                                        {lang.weekly}
                                    </Option>
                                    <Option key="monthly" value="8">
                                        {lang.monthly}
                                    </Option>
                                </Select>
                            </Form.Item>
                        ) : (
                            ''
                        )}
                        {statisticPeriodType != '16' ? (
                            <Form.Item {...formItemLayout} label={lang.timeSelect}>
                                <DatePicker
                                    format={dateFormat}
                                    value={timeTo ? moment(timeTo, dateFormat) : null}
                                    onChange={this.handleEndTimeChange.bind(this)}
                                />
                            </Form.Item>
                        ) : (
                            ''
                        )}
                    </Form>
                </div>
            </ModalControl>
        );
    }

    componentWillMount() {
        const { formData } = this.props;
        if (formData) {
            const { statisticPeriodType, timeFrom, timeTo, subTimeFrom, subTimeTo, showType } = formData;
            this.setState({
                statisticPeriodType: statisticPeriodType || '2',
                timeFrom: timeFrom || undefined,
                timeTo: timeTo || undefined,
                subTimeFrom: subTimeFrom || undefined,
                subTimeTo: subTimeTo || undefined,
                showType: showType || '1',
            });
        }
    }

    handleTimeTypeChanged(e) {
        this.setState({
            statisticPeriodType: e.target.value,
        });
    }

    handleStartTimeChange(date, dateString) {
        this.setState({
            timeFrom: dateString,
        });
    }

    handleEndTimeChange(date, dateString) {
        this.setState({
            timeTo: dateString,
        });
    }

    handleShowTypeChange(value) {
        this.setState({
            showType: value,
        });
    }

    getFormValue() {
        let { statisticPeriodType, timeTo, showType } = this.state;
        if (!timeTo) {
            timeTo = new Date();
        }
        let startTime = undefined;
        let endTime = undefined;
        let subTimeTo = undefined;
        let subTimeFrom = undefined;
        if (timeTo) {
            if (timeTo.constructor === String) {
                timeTo = new Date(timeTo);
            }
            let month = timeTo.getMonth() + 1;
            endTime =
                timeTo.getFullYear() + '-' + (month >= 10 ? month : '0' + month) + '-' + (timeTo.getDate() >= 10 ? timeTo.getDate() : '0' + timeTo.getDate());
            let dateTime = this.settingDate(timeTo);
            startTime = dateTime.timeFrom;
            subTimeTo = dateTime.subTimeTo;
            subTimeFrom = dateTime.subTimeFrom;
        }
        let formData = {
            statisticPeriodType: statisticPeriodType ? parseInt(statisticPeriodType, 10) : statisticPeriodType,
            timeFrom: startTime,
            timeTo: endTime,
            subTimeTo: subTimeTo,
            subTimeFrom: subTimeFrom,
        };
        if (statisticPeriodType == '16' || statisticPeriodType == 'any') {
            formData.showType = showType ? parseInt(showType, 10) : showType;
        } else {
            formData.showType = 1;
        }
        return formData;
    }

    settingDate(date) {
        const { statisticPeriodType } = this.state;
        const startTime = this.state.timeFrom;
        let endTime = new DateTime(date).addDays(0).getValue();
        let subTimeFrom = undefined;
        let subTimeTo = undefined;
        if (statisticPeriodType == '2' || statisticPeriodType == 'daily') {
            let days = this.settingDaySub(date);
            subTimeFrom = days.subTimeFrom;
            subTimeTo = days.subTimeTo;
            endTime.setDate(endTime.getDate() - 2);
        } else if (statisticPeriodType == '4' || statisticPeriodType == 'weekly') {
            let week = this.settingWeekSub(date);
            subTimeFrom = week.subTimeFrom;
            subTimeTo = week.subTimeTo;
            endTime.setDate(endTime.getDate() - 14);
        } else if (statisticPeriodType == '8' || statisticPeriodType == 'monthly') {
            let subMonth = this.settingMonthSub(date);
            subTimeFrom = subMonth.subTimeFrom;
            subTimeTo = subMonth.subTimeTo;
            endTime.setMonth(endTime.getMonth() - 2);
        }
        let month = endTime.getMonth() + 1;
        let timeFrom =
            endTime.getFullYear() + '-' + (month >= 10 ? month : '0' + month) + '-' + (endTime.getDate() >= 10 ? endTime.getDate() : '0' + endTime.getDate());
        if (statisticPeriodType == '16' || statisticPeriodType == 'any') {
            timeFrom = startTime;
            subTimeFrom = startTime;
            subTimeTo = startTime;
        }
        return {
            timeFrom: timeFrom,
            subTimeFrom: subTimeFrom,
            subTimeTo: subTimeTo,
        };
    }

    settingDaySub(date) {
        let subStart = new DateTime(date).addDays(0).getValue();
        let subStartMonth = subStart.getMonth() + 1;
        let subStartTime =
            subStart.getFullYear() +
            '-' +
            (subStartMonth >= 10 ? subStartMonth : '0' + subStartMonth) +
            '-' +
            (subStart.getDate() >= 10 ? subStart.getDate() : '0' + subStart.getDate());

        subStart.setDate(subStart.getDate() + 1);
        let subEndMonth = subStart.getMonth() + 1;
        let subEndTime =
            subStart.getFullYear() +
            '-' +
            (subEndMonth >= 10 ? subEndMonth : '0' + subEndMonth) +
            '-' +
            (subStart.getDate() >= 10 ? subStart.getDate() : '0' + subStart.getDate());
        return { subTimeFrom: subStartTime, subTimeTo: subEndTime };
    }

    settingWeekSub(date) {
        let subStart = new DateTime(date).addDays(0).getValue();
        let day = subStart.getDay() || 7;
        subStart.setDate(subStart.getDate() - day + 1);
        let subStartMonth = subStart.getMonth() + 1;
        let subStartTime =
            subStart.getFullYear() +
            '-' +
            (subStartMonth >= 10 ? subStartMonth : '0' + subStartMonth) +
            '-' +
            (subStart.getDate() >= 10 ? subStart.getDate() : '0' + subStart.getDate());

        let subEnd = new DateTime(date).addDays(0).getValue();
        subEnd.setDate(subEnd.getDate() + (7 - day));
        let subEndMonth = subEnd.getMonth() + 1;
        let subEndTime =
            subEnd.getFullYear() +
            '-' +
            (subEndMonth >= 10 ? subEndMonth : '0' + subEndMonth) +
            '-' +
            (subEnd.getDate() >= 10 ? subEnd.getDate() : '0' + subEnd.getDate());
        return { subTimeFrom: subStartTime, subTimeTo: subEndTime };
    }

    settingMonthSub(date) {
        let subStart = new DateTime(date).addDays(0).getValue();
        let subMonth = subStart.getMonth() + 1;
        let days = new Date(subStart.getFullYear(), subStart.getMonth() + 1, 0).getDate();
        let firstDay = subStart.getFullYear() + '-' + (subMonth >= 10 ? subMonth : '0' + subMonth) + '-1';
        let lastDay = subStart.getFullYear() + '-' + (subMonth >= 10 ? subMonth : '0' + subMonth) + '-' + (days >= 10 ? days : '0' + days);
        return { subTimeFrom: firstDay, subTimeTo: lastDay };
    }

    handleSureFormData() {
        const { onChange, onShowModal } = this.props;
        if (onChange) {
            const options = this.getFormValue();
            onChange(options);
        }
        if (onShowModal) {
            onShowModal(false);
        }
    }

    handleCancelModal() {
        const { onShowModal } = this.props;
        if (onShowModal) {
            onShowModal(false);
        }
    }
}

export default reduxUtility.connectComponent({
    component: TimeConditionSetFormModal,
    stateProps: ['lang'],
    actionProps: [],
});
