/**
 * Created by benyue.liu on 2017/6/11.
 */
import React, { Component } from 'react';
import { Slider } from 'antd';

class SliderFormControl extends Component {
    render() {
        const { value, included, min, max, step, disabled } = this.props;
        return (
            <Slider
                value={value}
                min={min}
                max={max}
                step={step}
                included={included}
                style={{ marginTop: 7 }}
                disabled={disabled || false}
                onChange={this.handleSliderValueChange.bind(this)}
            />
        );
    }

    shouldComponentUpdate(nextProps, nextState) {
        const { value, disabled } = this.props;
        return nextProps.value != value || nextProps.disabled != disabled;
    }

    handleSliderValueChange(value) {
        const { onChange } = this.props;
        onChange && onChange(value);
    }
}

module.exports = SliderFormControl;
