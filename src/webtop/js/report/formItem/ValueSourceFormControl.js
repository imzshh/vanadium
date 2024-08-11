/**
 * Created by benyue.liu on 2017/6/11.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import { Select } from 'antd';
const Option = Select.Option;

class ValueSourceFormControl extends Component {
    render() {
        const { value, placeholder, lang, type, disabled } = this.props;
        let valueSourceChildren = [
            {
                name: lang.urlParams,
                value: 'queryString',
            },
            {
                name: lang.pageAttribute,
                value: 'pageAttribute',
            },
            {
                name: lang.reportAttribute,
                value: 'reportAttribute',
            },
        ];
        if (type == 'report') {
            valueSourceChildren = [
                {
                    name: lang.urlParams,
                    value: 'queryString',
                },
            ];
        } else if (type == 'page' || type == 'dataSource') {
            valueSourceChildren = [
                {
                    name: lang.urlParams,
                    value: 'queryString',
                },
                {
                    name: lang.reportAttribute,
                    value: 'reportAttribute',
                },
            ];
        }
        return (
            <Select
                value={value}
                placeholder={placeholder}
                style={{ marginTop: 5, marginBottom: 5 }}
                disabled={disabled || false}
                onChange={this.handleSelectedValueChange.bind(this)}
            >
                {valueSourceChildren &&
                    valueSourceChildren.map((item, index) => {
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
        const { value, disabled } = this.props;
        return nextProps.value != value || nextProps.disabled != disabled;
    }

    handleSelectedValueChange(value) {
        const { onChange } = this.props;
        onChange && onChange(value);
    }
}

export default reduxUtility.connectComponent({
    component: ValueSourceFormControl,
    stateProps: ['lang'],
    actionProps: [],
});
