/**
 * Created by Administrator on 2016-7-14.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Form,Input,Modal,Radio,message} from 'antd';

const FormItem = Form.Item;
const RadioGroup = Radio.Group;

class ActivityModal extends Component {

    render(){
        const {visible,data,lang} = this.props;
        const { getFieldProps } = this.props.form;
        const formItemLayout = {
            labelCol: { span: 6 },
            wrapperCol: { span: 14 ,offset:1}
        };
        if(!data){
            return null;
        }
        let createdAt = undefined;
        if(data.createdAt){
            createdAt = data.createdAt.substring(0,10) + ' ' + data.createdAt.substring(11,19);
        }
        return (
            <Modal title={lang.viewActivity} onOk={this.handleShowModal.bind(this)} onCancel={this.handleHideModal.bind(this)} visible={visible}>
                <div className="v-modal-body-padding">
                    <Form horizontal form={this.props.form}>
                        <FormItem {...formItemLayout} label={lang.title}>
                            <Input disabled={true} {...getFieldProps('title', { initialValue: data.title })}/>
                        </FormItem>
                        <FormItem {...formItemLayout} label={lang.time}>
                            <Input disabled={true} {...getFieldProps('createdAt', { initialValue: createdAt })}/>
                        </FormItem>
                        <FormItem {...formItemLayout} label={lang.nextSampleCode}>
                            <Input disabled={true} {...getFieldProps('title', { initialValue: data.nextSampleCode })}/>
                        </FormItem>
                        <FormItem {...formItemLayout} label={lang.level}>
                            <RadioGroup value='part'>
                                <Radio disabled={true} key='part' value='part'>{lang.part}</Radio>
                                <Radio disabled={true} key='point' value='point'>{lang.monitoring}</Radio>
                            </RadioGroup>
                            <Input type="textarea" disabled={true}/>
                        </FormItem>
                        <FormItem {...formItemLayout} label={lang.content}>
                            <Input type="textarea" disabled={true} {...getFieldProps('content', { initialValue: data.content })}/>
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