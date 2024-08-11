/**
 * Created by benyue.liu on 2017/6/11.
 */
import React, { Component } from 'react';
import { InputNumber } from 'antd';

class NumberFormControl extends Component {
    render() {
        const { value, placeholder, min, max, step, disabled } = this.props;
        return (
            <InputNumber
                value={value}
                placeholder={placeholder}
                min={min}
                max={max}
                step={step}
                style={{ width: '100%' }}
                disabled={disabled || false}
                onChange={this.handleNumberValueChange.bind(this)}
            />
        );
    }

    shouldComponentUpdate(nextProps, nextState) {
        const { value, disabled } = this.props;
        return nextProps.value != value || nextProps.disabled != disabled;
    }

    handleNumberValueChange(value) {
        const { onChange } = this.props;
        onChange && onChange(value);
    }
}

module.exports = NumberFormControl;
