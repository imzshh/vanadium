/**
 * Created by Administrator on 2016/6/6 0006.
 */
import React, {Component} from 'react';
import {Radio,Form,message} from 'antd';

const RadioGroup = Radio.Group;

class ReportTimeTypeForm extends Component {

    render(){
        let {lang,data} = this.props;
        const radioStyle = {
            display: 'block',
            marginLeft: '10px',
            height: '30px',
            lineHeight: '30px',
        };
        return(
            <RadioGroup value={data} onChange={this.handleChanged.bind(this)}>
                <Radio style={radioStyle} key="daily" value={2}>{lang.dailyReport}</Radio>
                <Radio style={radioStyle} key="weekly" value={4}>{lang.weeklyReport}</Radio>
                <Radio style={radioStyle} key="monthly" value={8}>{lang.monthlyReport}</Radio>
                <Radio style={radioStyle} key="any" value={16}>{lang.anyTime}</Radio>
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