import React, {Component} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Row,Col,Form,Input,DatePicker,Button,InputNumber,Checkbox,message} from 'antd';

const createForm = Form.create;
const FormItem = Form.Item;


class SampleSettingBox extends Component {

    constructor(props){
        super(props);
        this.state = {
            timeChecked: false,
            sampleChecked: false,
            carChecked: false
        };
    }

    render(){
        const {lang,data} = this.props;
        const {timeChecked,sampleChecked,carChecked} = this.state;
        const { getFieldProps } = this.props.form;
        const formItemLayout = {
            labelCol: { span: 1 },
            wrapperCol: { span: 21,offset:1}
        };

        return(
            <Form form={this.props.form} horizontal onSubmit={this.handleSubmit.bind(this)} onFieldsChange={this.listeningFormChange.bind(this)}>
                <FormItem>
                    <Checkbox onChange={this.handleTimeChange.bind(this)} checked={timeChecked}>{lang.measuringTime}</Checkbox>
                </FormItem>
                <FormItem {...formItemLayout} label={lang.from} inline>
                    <DatePicker showTime {...getFieldProps('measuredAtFrom')} format="yyyy/MM/dd HH:mm:ss" disabled={timeChecked}/>
                </FormItem>
                <FormItem {...formItemLayout} label={lang.goTo}>
                    <DatePicker showTime {...getFieldProps('measuredAtTo')} format="yyyy/MM/dd HH:mm:ss" disabled={timeChecked}/>
                </FormItem>
                <FormItem>
                    <Checkbox onChange={this.handleCountChange.bind(this)} checked={sampleChecked}>{lang.samplesCount}</Checkbox>
                </FormItem>
                <FormItem  labelCol={{span:2}} wrapperCol= {{span: 16}} label={lang.nearest}>
                    <InputNumber {...getFieldProps('limit',{initialValue:data.limit || ''})} disabled={sampleChecked}/>
                    {lang.samplesEnd}
                </FormItem>
                <FormItem>
                    <Checkbox onChange={this.handleCodeChange.bind(this)} checked={carChecked}>{lang.carBodyCode}</Checkbox>
                </FormItem>
                <FormItem wrapperCol={{span: 16}}>
                    <Input type="text" {...getFieldProps('codes',{initialValue:data.codes || ''})} disabled={carChecked}/>
                </FormItem>
                <Button type="primary" htmlType="submit">{lang.query}</Button>
            </Form>
        )
    }

    handleTimeChange(){
        this.setState({
            timeChecked: !this.state.timeChecked
        });
    }

    handleCountChange(){
        this.setState({
            sampleChecked: !this.state.sampleChecked
        });
    }

    handleCodeChange(){
        this.setState({
            carChecked: !this.state.carChecked
        });
    }

    listeningFormChange(props,fields){
        this.props.onListeningForm(props,fields);
    }

    handleSubmit(event){
        event.preventDefault();
        this.props.form.validateFields((errors, values) => {
            this.props.onSubmitData(values);
        });
    }
}

SampleSettingBox = createForm()(SampleSettingBox);

export default reduxUtility.connectComponent({
    component: SampleSettingBox,
    stateProps: [
        'lang'

    ],
    actionProps: [
        'setError'
    ]
});