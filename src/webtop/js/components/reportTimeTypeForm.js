/**
 * Created by Administrator on 2016/6/6 0006.
 */
import React, {Component} from 'react';
import {Radio,Form,message} from 'antd';

const RadioGroup = Radio.Group;

class ReportTimeTypeForm extends Component {

    constructor(props){
        super(props);
        this.state = {
            type: 2
        }
    }

    render(){
        let {lang} = this.props;
        let {type} = this.state;

        return(
            <div className='v-form-center'>
                <Form form={this.props.form}>
                    <RadioGroup value={type} onChange={this.handleChanged.bind(this)}>
                        <Radio  key="daily" value={2}>{lang.dailyReport}</Radio>
                        <Radio  key="weekly" value={4}>{lang.weeklyReport}</Radio>
                        <Radio  key="monthly" value={8}>{lang.monthlyReport}</Radio>
                        <Radio  key="any" value={16}>{lang.anyTime}</Radio>
                    </RadioGroup>
                </Form>
            </div>

        )
    }

    componentWillMount(){
        let {type} = this.state;
        this.props.onGetData(type);
    }

    handleChanged(e){
        this.setState({
            type: e.target.value
        });
        this.props.onGetData(e.target.value);
    }
}

module.exports = ReportTimeTypeForm;