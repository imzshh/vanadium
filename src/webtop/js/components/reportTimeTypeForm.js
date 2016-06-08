/**
 * Created by Administrator on 2016/6/6 0006.
 */
import React, {Component} from 'react';
import {Radio,Form,message} from 'antd';

const FormItem = Form.Item;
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

        const radioStyle = {
            display: 'block',
            height: '30px',
            lineHeight: '30px'
        };

        return(
            <Form form={this.props.form} horizontal>
                <FormItem>
                    <RadioGroup value={type} onChange={this.handleChanged.bind(this)}>
                        <Radio style={radioStyle} key="daily" value={2}>{lang.dailyReport}</Radio>
                        <Radio style={radioStyle} key="weekly" value={4}>{lang.weeklyReport}</Radio>
                        <Radio style={radioStyle} key="monthly" value={8}>{lang.monthlyReport}</Radio>
                        <Radio style={radioStyle} key="any" value={16}>{lang.anyTime}</Radio>
                    </RadioGroup>
                </FormItem>
            </Form>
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