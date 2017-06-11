/**
 * Created by benyue.liu on 2017/6/11.
 */
import React, {Component} from 'react';
import {InputNumber} from 'antd';

class NumberFormControl extends Component {

    render(){
        const {value,placeholder,min,max,step} = this.props;
        return (
            <InputNumber value={value} placeholder={placeholder} min={min} max={max} step={step}
                         onChange={this.handleNumberValueChange.bind(this)}/>
        )
    }

    shouldComponentUpdate(nextProps,nextState){
        const {value} = this.props;
        return nextProps.value != value;
    }

    handleNumberValueChange(value){
        const {onChange} = this.props;
        onChange(value);
    }
}

module.exports = NumberFormControl;