/**
 * Created by benyue.liu on 2017/6/11.
 */
import React, { Component } from 'react';
import { Radio } from 'antd';
const RadioGroup = Radio.Group;

class RadioFormControl extends Component {
    render() {
        const { children, value, horizontal, disabled } = this.props;
        const radioClassName = horizontal ? '' : 'v-display-block';
        return (
            <RadioGroup value={value} disabled={disabled || false} onChange={this.handleRadioValueChange.bind(this)}>
                {children &&
                    children.map((item, index) => {
                        return (
                            <Radio value={item.value} key={index} className={radioClassName}>
                                {item.name}
                            </Radio>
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

module.exports = RadioFormControl;
