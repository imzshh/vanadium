/**
 * Created by benyue.liu on 2017/6/11.
 */
import React, { Component } from 'react';
import { Radio } from 'antd';
const RadioButton = Radio.Button;
const RadioGroup = Radio.Group;

class RadioButtonFormControl extends Component {
    render() {
        const { children, value, disabled } = this.props;
        return (
            <RadioGroup value={value} disabled={disabled || false} onChange={this.handleRadioValueChange.bind(this)}>
                {children &&
                    children.map((item, index) => {
                        return (
                            <RadioButton value={item.value} key={index}>
                                {item.name}
                            </RadioButton>
                        );
                    })}
            </RadioGroup>
        );
    }

    shouldComponentUpdate(nextProps, nextState) {
        const { value, disabled } = this.props;
        return nextProps.value != value || nextProps.disabled != disabled;
    }

    handleRadioValueChange(e) {
        const { onChange } = this.props;
        onChange && onChange(e.target.value);
    }
}

module.exports = RadioButtonFormControl;
