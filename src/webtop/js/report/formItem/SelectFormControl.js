/**
 * Created by benyue.liu on 2017/6/9.
 */
import React, { Component } from 'react';
import { Select } from 'antd';
const Option = Select.Option;

class SelectFormControl extends Component {
    render() {
        const { children, value, placeholder, disabled, allowClear } = this.props;
        return (
            <Select
                value={value}
                placeholder={placeholder}
                disabled={disabled || false}
                allowClear={allowClear || false}
                onChange={this.handleSelectedValueChange.bind(this)}
            >
                {children &&
                    children.map((item, index) => {
                        return (
                            <Option value={item.value} key={index}>
                                {item.name}
                            </Option>
                        );
                    })}
            </Select>
        );
    }

    shouldComponentUpdate(nextProps, nextState) {
        const { value, disabled, children } = this.props;
        return nextProps.value != value || nextProps.children != children || nextProps.disabled != disabled;
    }

    handleSelectedValueChange(value) {
        const { onChange } = this.props;
        onChange && onChange(value);
    }
}

module.exports = SelectFormControl;
