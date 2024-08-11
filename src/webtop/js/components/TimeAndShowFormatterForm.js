/**
 * Created by Administrator on 2016/6/6 0006.
 */
import React, { Component } from 'react';
import DateTime from '../utilities/DateTime';
import * as reduxUtility from '../utilities/reduxUtility';
import * as typeUtility from '../utilities/typeUtility';

import moment from 'moment';
import { Select, Form, DatePicker } from 'antd';
const FormItem = Form.Item;
const Option = Select.Option;

class TimeAndShowFormatterForm extends Component {
    render() {
        let { lang, type } = this.props;
        let { timeFrom, timeTo, showType } = this.props.data || {};
        showType = showType && showType + '';

        const formItemLayout = {
            labelCol: { span: 8 },
            wrapperCol: { span: 16 },
        };

        let dateFormat = 'YYYY-MM-DD';
        let isShowTime = false;
        if ((type == 16 || type == 'any') && showType == '1') {
            dateFormat = 'YYYY-MM-DD HH:mm:ss';
            isShowTime = true;
        }

        let optionHtml = (type) => {
            if (type == 16 || type == 'any') {
                return (
                    <div>
                        <FormItem {...formItemLayout} label={lang.beginTime}>
                            <DatePicker
                                format={dateFormat}
                                value={timeFrom ? moment(timeFrom, dateFormat) : null}
                                showTime={isShowTime}
                                onChange={this.handleStartTimeChange.bind(this)}
                            />
                        </FormItem>
                        <FormItem {...formItemLayout} label={lang.endTime}>
                            <DatePicker
                                format={dateFormat}
                                value={timeTo ? moment(timeTo, dateFormat) : null}
                                showTime={isShowTime}
                                onChange={this.handleEndTimeChange.bind(this)}
                            />
                        </FormItem>
                        <FormItem {...formItemLayout} label={lang.timeType}>
                            <Select value={showType} onChange={this.handleShowTypeChange.bind(this)}>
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
                        </FormItem>
                    </div>
                );
            } else {
                return (
                    <FormItem {...formItemLayout} label={lang.timeSelect}>
                        <DatePicker format={dateFormat} value={timeTo ? moment(timeTo, dateFormat) : null} onChange={this.handleEndTimeChange.bind(this)} />
                    </FormItem>
                );
            }
        };

        return <Form horizontal>{optionHtml(type)}</Form>;
    }

    componentWillMount() {
        let data = this.props.data;
        if (data) {
            this.getFormValue(data);
        }
    }

    shouldComponentUpdate(nextProps, nextState) {
        return this.props.type != nextProps.type || !typeUtility.isEqualObject(this.props.data, nextProps.data);
    }

    componentDidUpdate(nextProps) {
        const { type, data } = this.props;
        const isUpdate = nextProps.type != type;
        if (isUpdate) {
            this.getFormValue(data);
        }
    }

    handleStartTimeChange(date, dateString) {
        const data = this.props.data;
        let newData = { timeFrom: dateString };
        if (data) {
            newData = Object.assign({}, data, { timeFrom: dateString });
        }
        this.getFormValue(newData);
    }

    handleEndTimeChange(date, dateString) {
        const data = this.props.data;
        let newData = { timeTo: dateString };
        if (data) {
            newData = Object.assign({}, data, { timeTo: dateString });
        }
        this.getFormValue(newData);
    }

    handleShowTypeChange(value) {
        const data = this.props.data;
        let newData = { showType: value };
        if (data) {
            newData = Object.assign({}, data, { showType: value });
        }
        this.getFormValue(newData);
    }

    getFormValue(data) {
        const { type, onChange } = this.props;
        let { timeTo, showFormatter, showType } = data;
        if (showType) {
            showType = parseInt(showType, 10);
        }
        const isShowTime = (type == 16 || type == 'any') && showType == 1;
        let endTime = this.setYYYYMMDDHHmmssString(timeTo, isShowTime);
        let dateTime = this.settingDate(endTime, data, isShowTime);
        let startTime = dateTime.timeFrom;
        let subTimeTo = dateTime.subTimeTo;
        let subTimeFrom = dateTime.subTimeFrom;
        let formData = {
            timeFrom: startTime,
            timeTo: endTime,
            subTimeTo: subTimeTo,
            subTimeFrom: subTimeFrom,
            showFormatter: showFormatter,
        };
        if (type == 16 || type == 'any') {
            formData.showType = showType;
        } else {
            formData.showType = 1;
        }
        onChange && onChange(formData);
    }

    setYYYYMMDDHHmmssString(adjustTime, isShowTime) {
        const currentDate = new Date();
        if (!adjustTime) {
            adjustTime = currentDate;
        }
        let currentHHmmss = null;
        if (adjustTime.constructor === String) {
            if (adjustTime.length <= 10 && isShowTime) {
                const currentHours = currentDate.getHours();
                const currentMinutes = currentDate.getMinutes();
                const currentSeconds = currentDate.getSeconds();
                currentHHmmss = `${currentHours < 10 ? '0' + currentHours : currentHours}:${currentMinutes < 10 ? '0' + currentMinutes : currentMinutes}:${
                    currentSeconds < 10 ? '0' + currentSeconds : currentSeconds
                }`;
            }
            adjustTime = new Date(adjustTime);
        }
        const years = adjustTime.getFullYear();
        const months = adjustTime.getMonth() + 1;
        const days = adjustTime.getDate();
        const hours = adjustTime.getHours();
        const minutes = adjustTime.getMinutes();
        const seconds = adjustTime.getSeconds();
        const monthsFormat = months < 10 ? '0' + months : months;
        const daysFormat = days < 10 ? '0' + days : days;
        const hoursFormat = hours < 10 ? '0' + hours : hours;
        const minutesFormat = minutes < 10 ? '0' + minutes : minutes;
        const secondsFormat = seconds < 10 ? '0' + seconds : seconds;
        if (isShowTime) {
            if (currentHHmmss) {
                return `${years}-${monthsFormat}-${daysFormat} ${currentHHmmss}`;
            }
            return `${years}-${monthsFormat}-${daysFormat} ${hoursFormat}:${minutesFormat}:${secondsFormat}`;
        }
        return `${years}-${monthsFormat}-${daysFormat}`;
    }

    settingDate(date, data, isShowTime) {
        if (!date) {
            date = new Date();
        }
        if (date.constructor === String) {
            date = new Date(date);
        }
        const { type } = this.props;
        const startTime = data && data.timeFrom;
        let endTime = new DateTime(date).addDays(0).getValue();
        let subTimeFrom = undefined;
        let subTimeTo = undefined;
        if (type == 2 || type == 'daily') {
            let days = this.settingDaySub(date);
            subTimeFrom = days.subTimeFrom;
            subTimeTo = days.subTimeTo;
            endTime.setDate(endTime.getDate() - 2);
        } else if (type == 4 || type == 'weekly') {
            let week = this.settingWeekSub(date);
            subTimeFrom = week.subTimeFrom;
            subTimeTo = week.subTimeTo;
            endTime.setDate(endTime.getDate() - 14);
        } else if (type == 8 || type == 'monthly') {
            let subMonth = this.settingMonthSub(date);
            subTimeFrom = subMonth.subTimeFrom;
            subTimeTo = subMonth.subTimeTo;
            endTime.setMonth(endTime.getMonth() - 2);
        }
        let timeFrom = this.setYYYYMMDDHHmmssString(endTime, isShowTime);
        if (type == 16 || type == 'any') {
            const startTimeFormat = this.setYYYYMMDDHHmmssString(startTime, isShowTime);
            timeFrom = startTimeFormat;
            subTimeFrom = startTimeFormat;
            subTimeTo = startTimeFormat;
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
}

export default reduxUtility.connectComponent({
    component: TimeAndShowFormatterForm,
    stateProps: ['lang'],
    actionProps: [],
});
