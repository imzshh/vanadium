/**
 * Created by benyue.liu on 2017/6/9.
 */
import React, { Component } from 'react';
import * as fontUtility from '../../utilities/fontUtility';
const fontSizeList = fontUtility.fontSizes;
import { Select } from 'antd';
const Option = Select.Option;

class FontSizeSelectFormControl extends Component {
    render() {
        const { value, placeholder, disabled } = this.props;
        const sizeValue = value != null ? value + '' : value;
        return (
            <Select value={sizeValue} placeholder={placeholder} disabled={disabled || false} onChange={this.handleSelectFontSizeChange.bind(this)}>
                {fontSizeList &&
                    fontSizeList.map((size, index) => {
                        const optionValue = size.value + '';
                        return (
                            <Option key={index} value={optionValue}>
                                <span style={{ fontSize: size.value }}>{size.name}</span>
                            </Option>
                        );
                    })}
            </Select>
        );
    }

    shouldComponentUpdate(nextProps, nextState) {
        const { value, disabled } = this.props;
        return nextProps.value != value || nextProps.disabled != disabled;
    }

    handleSelectFontSizeChange(value) {
        const { onChange } = this.props;
        value = value ? parseInt(value, 10) : value;
        onChange && onChange(value);
    }
}

module.exports = FontSizeSelectFormControl;
