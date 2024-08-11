/**
 * Created by benyue.liu on 2017/6/11.
 */
import React, { Component } from 'react';
import { Select } from 'antd';
const Option = Select.Option;

class SourceFieldNameFormControl extends Component {
    render() {
        const { value, placeholder, reportAttributes, pageAttributes, valueType, disabled, valueSource } = this.props;
        const options = [];
        let attributes = null;
        if (valueSource == 'reportAttribute') {
            attributes = reportAttributes;
        } else if (valueSource == 'pageAttribute') {
            attributes = pageAttributes;
        }
        attributes &&
            Object.keys(attributes).map((key, index) => {
                const { label, name, controlType } = attributes[key];
                if (valueType == controlType) {
                    options.push(
                        <Option value={name} key={index}>
                            {label}
                        </Option>,
                    );
                }
            });
        return (
            <Select value={value} placeholder={placeholder} disabled={disabled || false} onChange={this.handleSelectedValueChange.bind(this)}>
                {options}
            </Select>
        );
    }

    shouldComponentUpdate(nextProps, nextState) {
        const { value, reportAttributes, pageAttributes, disabled } = this.props;
        return (
            nextProps.value != value ||
            nextProps.disabled != disabled ||
            nextProps.reportAttributes != reportAttributes ||
            nextProps.pageAttributes != pageAttributes
        );
    }

    handleSelectedValueChange(value) {
        const { onChange } = this.props;
        onChange && onChange(value);
    }
}

module.exports = SourceFieldNameFormControl;
