/**
 * Created by benyue.liu on 2017/6/11.
 */
import React, {Component} from 'react';
import {Input} from 'antd';

class TextboxFormControl extends Component {

    render(){
        const {value,placeholder,disabled} = this.props;
        return (
            <Input value={value} placeholder={placeholder} disabled={disabled || false} onChange={this.handleValueChange.bind(this)}/>
        )
    }

    shouldComponentUpdate(nextProps,nextState){
        const {value,disabled} = this.props;
        return nextProps.value != value || nextProps.disabled != disabled;
    }

    handleValueChange(e){
        const {onChange} = this.props;
        onChange && onChange(e.target.value);
    }
}

module.exports = TextboxFormControl;