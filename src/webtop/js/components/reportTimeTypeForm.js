/**
 * Created by Administrator on 2016/6/6 0006.
 */
import React, {Component} from 'react';
import {Radio,Form,message} from 'antd';

const RadioGroup = Radio.Group;
const RadioButton = Radio.Button;

class ReportTimeTypeForm extends Component {

    render(){
        let {lang,data} = this.props;
        return(
            <RadioGroup value={data} onChange={this.handleChanged.bind(this)}>
                <RadioButton key="daily" value={2}>{lang.daily}</RadioButton>
                <RadioButton key="weekly" value={4}>{lang.weekly}</RadioButton>
                <RadioButton key="monthly" value={8}>{lang.monthly}</RadioButton>
                <RadioButton key="any" value={16}>{lang.anyTime}</RadioButton>
            </RadioGroup>
        )
    }

    handleChanged(e){
        if(this.props.onChange){
            this.props.onChange(e.target.value);
        }
    }
}

module.exports = ReportTimeTypeForm;