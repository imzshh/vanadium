/**
 * Created by Administrator on 2016-7-14.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import DateTime from '../utilities/DateTime';
import {Form,Input,Modal,Radio,message} from 'antd';

const FormItem = Form.Item;
const RadioGroup = Radio.Group;

class ActivityModal extends Component {

    render(){
        const {visible,data,lang} = this.props;
        const { getFieldDecorator } = this.props.form;
        const formItemLayout = {
            labelCol: { span: 7 },
            wrapperCol: { span: 14}
        };
        if(!data){
            return null;
        }
        let occurredAt = undefined;
        if(data.occurredAt){
            occurredAt = DateTime.parse(data.occurredAt).toString();
        }
        return (
            <Modal maskClosable={false} title={lang.viewActivity} onOk={this.handleShowModal.bind(this)} onCancel={this.handleHideModal.bind(this)} visible={visible}>
                <div className="v-modal-body-padding">
                    <Form horizontal>
                        <FormItem {...formItemLayout} label={lang.title}>
                            {getFieldDecorator('title', { initialValue: data.title })(
                                <Input disabled={true} />
                            )}
                        </FormItem>
                        <FormItem {...formItemLayout} label={lang.time}>
                            {getFieldDecorator('occurredAt', { initialValue: occurredAt })(
                                <Input disabled={true} />
                            )}
                        </FormItem>
                        <FormItem {...formItemLayout} label={lang.nextSampleCode}>
                            {getFieldDecorator('title', { initialValue:  data.detail.nextCycleCode})(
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
                            {getFieldDecorator('content', { initialValue: data.detail.content })(
                                <Input type="textarea" disabled={true} />
                            )}
                        </FormItem>
                    </Form>
                </div>
            </Modal>
        )
    }

    handleShowModal(){
        if(this.props.onIsShowModal){
            this.props.onIsShowModal(false);
        }
    }

    handleHideModal(){
        if(this.props.onIsShowModal){
            this.props.onIsShowModal(false);
        }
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