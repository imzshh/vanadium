/**
 * Created by benyue.liu on 2017/6/11.
 */
import React, {Component} from 'react';
import {Select} from 'antd';
const Option = Select.Option;

class SourceFieldNameFormControl extends Component {

    render(){
        const {value,placeholder,attributes,valueType,disabled} = this.props;
        const options = [];
        attributes && Object.keys(attributes).map((key,index) => {
            const {label,name,controlType} = attributes[key];
            if(valueType == controlType){
                options.push(<Option value={name} key={index}>{label}</Option>);
            }
        });
        return (
            <Select value={value} placeholder={placeholder} disabled={disabled || false}
                    onChange={this.handleSelectedValueChange.bind(this)}>
                {options}
            </Select>
        )
    }

    shouldComponentUpdate(nextProps,nextState){
        const {value,attributes,disabled} = this.props;
        return nextProps.value != value || nextProps.disabled != disabled || nextProps.attributes != attributes;
    }

    handleSelectedValueChange(value){
        const {onChange} = this.props;
        onChange && onChange(value);
    }
}

module.exports = SourceFieldNameFormControl;