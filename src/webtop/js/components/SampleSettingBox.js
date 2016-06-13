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
            carChecked: false,
            measuredAtFrom: undefined,
            measuredAtTo: undefined,
            limit: 50,
            codes: ''
        };
    }

    render(){
        const {lang} = this.props;
        const {timeChecked,sampleChecked,carChecked,measuredAtFrom,measuredAtTo,limit,codes} = this.state;

        const formItemLayout = {
            labelCol: { span: 3 },
            wrapperCol: { span: 16,offset:1}
        };

        return(
            <Form form={this.props.form} horizontal onSubmit={this.handleSubmit.bind(this)}>
                <FormItem>
                    <Checkbox onChange={this.handleTimeChange.bind(this)} checked={timeChecked}>{lang.measuringTime}</Checkbox>
                </FormItem>
                <FormItem {...formItemLayout} label={lang.startTime} inline>
                    <DatePicker showTime value={measuredAtFrom} format="yyyy/MM/dd HH:mm:ss" disabled={timeChecked} onChange={this.handleMeasuredAtFromChange.bind(this)}/>
                </FormItem>
                <FormItem {...formItemLayout} label={lang.endTime}>
                    <DatePicker showTime value={measuredAtTo} format="yyyy/MM/dd HH:mm:ss" disabled={timeChecked} onChange={this.handleMeasuredAtToChange.bind(this)}/>
                </FormItem>
                <FormItem>
                    <Checkbox onChange={this.handleCountChange.bind(this)} checked={sampleChecked}>{lang.samplesCount}</Checkbox>
                </FormItem>
                <FormItem  labelCol={{span:2}} wrapperCol= {{span: 16,offset:1}} label={lang.nearest}>
                    <InputNumber value={limit} disabled={sampleChecked} onChange={this.handleLimitChange.bind(this)}/>
                    {lang.samplesEnd}
                </FormItem>
                <FormItem>
                    <Checkbox onChange={this.handleCodeChange.bind(this)} checked={carChecked}>{lang.carBodyCode}</Checkbox>
                </FormItem>
                <FormItem wrapperCol={{span: 16}}>
                    <Input type="text" value={codes} disabled={carChecked} onChange={this.handleCodesChange.bind(this)}/>
                </FormItem>
                <Button type="primary" htmlType="submit">{lang.query}</Button>
            </Form>
        )
    }

    componentDidMount(){
        if(this.props.onSubmitData){
            const {measuredAtFrom,measuredAtTo,limit,codes} = this.state;
            let option = {
                measuredAtFrom: measuredAtFrom,
                measuredAtTo: measuredAtTo,
                limit: limit,
                codes: codes
            };
            this.props.onSubmitData(option);
        }
    }

    handleCodesChange(value){
        this.setState({
            codes: value
        });
        if(this.props.onSubmitData){
            const {measuredAtFrom,measuredAtTo,limit} = this.state;
            let option = {
                measuredAtFrom: measuredAtFrom,
                measuredAtTo: measuredAtTo,
                limit: limit,
                codes: value
            };
            this.props.onSubmitData(option);
        }
    }

    handleMeasuredAtFromChange(value){
        this.setState({
            measuredAtFrom: value
        });
        if(this.props.onSubmitData){
            const {measuredAtTo,limit,codes} = this.state;
            let option = {
                measuredAtFrom: value,
                measuredAtTo: measuredAtTo,
                limit: limit,
                codes: codes
            };
            this.props.onSubmitData(option);
        }
    }

    handleMeasuredAtToChange(value){
        this.setState({
            measuredAtTo: value
        });
        if(this.props.onSubmitData){
            const {measuredAtFrom,limit,codes} = this.state;
            let option = {
                measuredAtFrom: measuredAtFrom,
                measuredAtTo: value,
                limit: limit,
                codes: codes
            };
            this.props.onSubmitData(option);
        }
    }

    handleLimitChange(value){
        this.setState({
            limit: value
        });
        if(this.props.onSubmitData){
            const {measuredAtFrom,measuredAtTo,codes} = this.state;
            let option = {
                measuredAtFrom: measuredAtFrom,
                measuredAtTo: measuredAtTo,
                limit: value,
                codes: codes
            };
            this.props.onSubmitData(option);
        }
    }

    handleTimeChange(e){
        this.setState({
            timeChecked: e.target.checked
        });
    }

    handleCountChange(e){
        this.setState({
            sampleChecked: e.target.checked
        });
    }

    handleCodeChange(e){
        this.setState({
            carChecked: e.target.checked
        });
    }

    handleSubmit(event){
        event.preventDefault();
        this.props.form.validateFields((errors, values) => {
            if(this.props.onSubmitData){
                this.props.onSubmitData(values);
            }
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