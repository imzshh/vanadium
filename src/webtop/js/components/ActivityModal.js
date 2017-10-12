/**
 * Created by Administrator on 2016-7-14.
 */
import React, {Component} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import DateTime from '../utilities/DateTime';
import {Form,Input,Modal,Radio,message} from 'antd';

import ModalControl from './ModalControl';
const FormItem = Form.Item;
const RadioGroup = Radio.Group;

class ActivityModal extends Component {

    render(){
        const {visible,data,lang} = this.props;
        const { getFieldDecorator } = this.props.form;
        if(!data){
            return null;
        }
        let {title,occurredAt,detail} = data || {};
        const {nextCycleCode,content} = detail || {};
        const formItemLayout = {
            labelCol: { span: 7 },
            wrapperCol: { span: 14}
        };
        if(occurredAt){
            occurredAt = DateTime.parse(occurredAt).toString();
        }
        return (
            <ModalControl maskClosable={false} title={lang.viewActivity} visible={visible} footer={null}
                        onOk={this.handleShowModal.bind(this)} onCancel={this.handleHideModal.bind(this)}>
                <div className="v-modal-body-padding">
                    <Form horizontal>
                        <FormItem {...formItemLayout} label={lang.title}>
                            {getFieldDecorator('title', { initialValue: title })(
                                <Input disabled={true} />
                            )}
                        </FormItem>
                        <FormItem {...formItemLayout} label={lang.time}>
                            {getFieldDecorator('occurredAt', { initialValue: occurredAt })(
                                <Input disabled={true} />
                            )}
                        </FormItem>
                        <FormItem {...formItemLayout} label={lang.nextSampleCode}>
                            {getFieldDecorator('title', { initialValue:  nextCycleCode})(
                                <Input disabled={true} />
                            )}
                        </FormItem>
                        <FormItem {...formItemLayout} label={lang.level}>
                            <RadioGroup value='part'>
                                <Radio disabled={true} key='part' value='part'>{lang.part}</Radio>
                                <Radio disabled={true} key='point' value='point'>{lang.monitoring}</Radio>
                            </RadioGroup>
                            <Input type="textarea" disabled={true}/>
                        </FormItem>
                        <FormItem {...formItemLayout} label={lang.content}>
                            {getFieldDecorator('content', { initialValue: content })(
                                <Input type="textarea" disabled={true} />
                            )}
                        </FormItem>
                    </Form>
                </div>
            </ModalControl>
        )
    }

    handleShowModal(){
        const {onCancel} = this.props;
        onCancel && onCancel();
    }

    handleHideModal(){
        const {onCancel} = this.props;
        onCancel && onCancel();
    }
}

ActivityModal = Form.create()(ActivityModal);

export default reduxUtility.connectComponent({
    component: ActivityModal,
    stateProps: [
        'lang'
    ],
    actionProps: []
});