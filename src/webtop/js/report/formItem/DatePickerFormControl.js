/**
 * Created by benyue.liu on 2017/6/11.
 */
import React, {Component} from 'react';
import {DatePicker} from 'antd';
import moment from 'moment';

class DatePickerFormControl extends Component {

    render(){
        const {value,placeholder,format,showTime} = this.props;
        const dateFormat = format || "YYYY-MM-DD HH:mm:ss";
        const dateValue = value ? moment(value,dateFormat) : null;
        return (
            <DatePicker value={dateValue} placeholder={placeholder} showTime={showTime} format={dateFormat}
                         onChange={this.handleDatePickerValueChange.bind(this)}/>
        )
    }

    shouldComponentUpdate(nextProps,nextState){
        const {value} = this.props;
        return nextProps.value != value;
    }

    handleDatePickerValueChange(date,dateString){
        const {onChange} = this.props;
        onChange(dateString);
    }
}

module.exports = DatePickerFormControl;