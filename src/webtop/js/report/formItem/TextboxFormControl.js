/**
 * Created by benyue.liu on 2017/6/11.
 */
import React, {Component} from 'react';
import {Input} from 'antd';

class NumberFormControl extends Component {

    render(){
        const {value,placeholder} = this.props;
        return (
            <Input value={value} placeholder={placeholder} onChange={this.handleValueChange.bind(this)}/>
        )
    }

    shouldComponentUpdate(nextProps,nextState){
        const {value} = this.props;
        return nextProps.value != value;
    }

    handleValueChange(e){
        const {onChange} = this.props;
        onChange(e.target.value);
    }
}

module.exports = NumberFormControl;