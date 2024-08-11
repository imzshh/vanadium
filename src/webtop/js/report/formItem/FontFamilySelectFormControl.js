/**
 * Created by benyue.liu on 2017/6/9.
 */
import React, { Component } from 'react';
import * as fontUtility from '../../utilities/fontUtility';
const fontFamilyList = fontUtility.fontFamilies;
import { Select } from 'antd';
const Option = Select.Option;

class FontFamilySelectFormControl extends Component {
    render() {
        const { value, placeholder, disabled } = this.props;
        return (
            <Select value={value} placeholder={placeholder} disabled={disabled || false} onChange={this.handleSelectFamilyChange.bind(this)}>
                {fontFamilyList &&
                    fontFamilyList.map((family, index) => {
                        return (
                            <Option key={index} value={family.value}>
                                <span style={{ fontFamily: family.value }}>{family.name}</span>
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

    handleSelectFamilyChange(value) {
        const { onChange } = this.props;
        onChange && onChange(value);
    }
}

module.exports = FontFamilySelectFormControl;
