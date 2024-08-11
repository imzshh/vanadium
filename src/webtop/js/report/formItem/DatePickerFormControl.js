/**
 * Created by benyue.liu on 2017/6/11.
 */
import React, { Component } from 'react';
import { DatePicker } from 'antd';
import moment from 'moment';

class DatePickerFormControl extends Component {
    render() {
        const { value, placeholder, format, showTime, disabled } = this.props;
        const dateFormat = format || 'YYYY-MM-DD HH:mm:ss';
        const dateValue = value ? moment(value, dateFormat) : null;
        return (
            <DatePicker
                value={dateValue}
                placeholder={placeholder}
                showTime={showTime}
                format={dateFormat}
                style={{ width: '100%' }}
                disabled={disabled || false}
                onChange={this.handleDatePickerValueChange.bind(this)}
            />
        );
    }

    shouldComponentUpdate(nextProps, nextState) {
        const { value, disabled } = this.props;
        return nextProps.value != value || nextProps.disabled != disabled;
    }

    handleDatePickerValueChange(date, dateString) {
        const { onChange } = this.props;
        onChange && onChange(dateString);
    }
}

module.exports = DatePickerFormControl;
