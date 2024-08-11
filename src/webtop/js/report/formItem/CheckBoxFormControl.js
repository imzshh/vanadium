/**
 * Created by benyue.liu on 2017/6/9.
 */
import React, { Component } from 'react';
import { Checkbox } from 'antd';

class CheckBoxFormControl extends Component {
    render() {
        const { value, type, disabled } = this.props;
        let options = {
            value: value,
        };
        if (!type || type == 'checked') {
            options = {
                checked: value,
            };
        }
        if (disabled) {
            options.disabled = disabled;
        }
        return <Checkbox {...options} onChange={this.handleCheckboxValueChange.bind(this)} />;
    }

    shouldComponentUpdate(nextProps, nextState) {
        const { value, disabled } = this.props;
        return nextProps.value != value || nextProps.disabled != disabled;
    }

    handleCheckboxValueChange(e) {
        const { onChange, type } = this.props;
        let value = e.target.value;
        if (!type || type == 'checked') {
            value = e.target.checked;
        }
        onChange && onChange(value);
    }
}

module.exports = CheckBoxFormControl;
