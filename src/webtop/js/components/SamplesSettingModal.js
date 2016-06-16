/**
 * Created by Administrator on 2016/6/13 0013.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Button,Form,Row,Card,Col,DatePicker,InputNumber,Input,message,Modal,Table,Checkbox} from 'antd';

import PointsSelect from '../components/PointsSelect';

import * as alarmEventsApi from '../apis/alarmEventsApi';

const createForm = Form.create;
const FormItem = Form.Item;

class SamplesSettingModal extends Component {

    render(){
        let {lang,visible,title} = this.props;

        const { getFieldProps } = this.props.form;
        const formItemLayout = {
            labelCol: { span: 6 },
            wrapperCol: { span: 15,offset:1}
        };

        return (
            <Modal visible={visible} title={title} onOk={this.handleOk.bind(this)} onCancel={this.handleCancel.bind(this)}>
                <Form form={this.props.form} horizontal>
                    <FormItem {...formItemLayout} label={lang.startTime}>
                        <DatePicker showTime {...getFieldProps('timeFrom')} format="yyyy/MM/dd HH:mm:ss"/>
                    </FormItem>
                    <FormItem {...formItemLayout} label={lang.endTime}>
                        <DatePicker showTime {...getFieldProps('timeTo')} format="yyyy/MM/dd HH:mm:ss"/>
                    </FormItem>
                    <FormItem {...formItemLayout} label={lang.carBodyCode}>
                        <Input type="text" {...getFieldProps('codes',{initialValue:''})}/>
                    </FormItem>
                    <FormItem  {...formItemLayout} label={lang.samplesCount}>
                        {lang.nearest}
                        <InputNumber style={{marginLeft:'5px',marginRight:'5px'}} {...getFieldProps('limit',{initialValue:50})}/>
                        {lang.samplesEnd}
                    </FormItem>
                </Form>
            </Modal>
        )
    }

    componentDidMount(){
        if(this.props.onQuery){
            this.props.form.validateFields((errors, values) => {
                this.props.onQuery(values);
            });
        }
    }

    handleOk(){
        if(this.props.onQuery){
            this.props.form.validateFields((errors, values) => {
                this.props.onQuery(values);
                if(this.props.onDisplay){
                    this.props.onDisplay(false);
                }
            });
        }
    }

    handleCancel(){
        if(this.props.onDisplay){
            this.props.onDisplay(false);
        }
    }
}

export default reduxUtility.connectComponent({
    component: SamplesSettingModal,
    stateProps: [
        'lang'
    ],
    actionProps: []
});