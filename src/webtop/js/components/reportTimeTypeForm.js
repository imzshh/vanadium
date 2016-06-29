/**
 * Created by Administrator on 2016/6/6 0006.
 */
import React, {Component} from 'react';
import {Radio,Form,message} from 'antd';

const RadioGroup = Radio.Group;

class ReportTimeTypeForm extends Component {

    render(){
        let {lang,data} = this.props;

        return(
            <div className='v-form-center'>
                <Form form={this.props.form}>
                    <RadioGroup value={data} onChange={this.handleChanged.bind(this)}>
                        <Radio  key="daily" value={2}>{lang.dailyReport}</Radio>
                        <Radio  key="weekly" value={4}>{lang.weeklyReport}</Radio>
                        <Radio  key="monthly" value={8}>{lang.monthlyReport}</Radio>
                        <Radio  key="any" value={16}>{lang.anyTime}</Radio>
                    </RadioGroup>
                </Form>
            </div>

        )
    }

    handleChanged(e){
        if(this.props.onChange){
            this.props.onChange(e.target.value);
        }
    }
}

module.exports = ReportTimeTypeForm;