/**
 * Created by benyue.liu on 2017/6/11.
 */
import React, {Component} from 'react';
import {Select} from 'antd';
const Option = Select.Option;

class SourceFieldNameFormControl extends Component {

    render(){
        const {value,placeholder,attributes,valueType} = this.props;
        return (
            <Select value={value} placeholder={placeholder} onChange={this.handleSelectedValueChange.bind(this)}>
                {
                    attributes && Object.keys(attributes).map((key,index) => {
                        const {label,name,controlType} = attributes[key];
                        if(valueType == controlType){
                            return <Option value={name} key={index}>{label}</Option>;
                        }
                    })
                }
            </Select>
        )
    }

    shouldComponentUpdate(nextProps,nextState){
        const {value,attributes} = this.props;
        return nextProps.value != value || nextProps.attributes != attributes;
    }

    handleSelectedValueChange(value){
        const {onChange} = this.props;
        onChange(value);
    }
}

module.exports = SourceFieldNameFormControl;