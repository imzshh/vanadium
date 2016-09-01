/**
 * Created by Administrator on 2016-7-26.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Button,Form,Modal,InputNumber,Input,DatePicker,message} from 'antd';

class CalibrationFormModal extends Component {

    render(){
        const {lang,visible,formType,data} = this.props;
        let calibratedX = null,calibratedY = null,calibratedZ = null,operatedAt = undefined,operatorName = '',modalTitle = lang.addCalibrationRecordOfFixture;
        if(formType == 'edit'){
            modalTitle = lang.exitCalibrationRecordOfFixture;
            if(data){
                calibratedX = data.calibratedX;
                calibratedY = data.calibratedY;
                calibratedZ = data.calibratedZ;
                operatedAt = data.time || undefined;
                operatorName = data.operatorName || '';
            }
        }
        const {getFieldProps} = this.props.form;
        const formItemLayout = {
            labelCol: { span: 7 },
            wrapperCol: { span: 12,offset: 1}
        };
        return (
            <Modal title={modalTitle} visible={visible} onOk={this.handleSubmitFormData.bind(this)} onCancel={this.handleCancelModal.bind(this)}>
                <div className="v-modal-body-padding">
                    <Form form={this.props.form} horizontal>
                        <Form.Item {...formItemLayout} label={lang.operatorName}>
                            <Input {...getFieldProps('operatorName', { initialValue: operatorName })}></Input>
                        </Form.Item>
                        <Form.Item {...formItemLayout} label={lang.calibratedX}>
                            <InputNumber {...getFieldProps('calibratedX', { initialValue: calibratedX })}></InputNumber>
                        </Form.Item>
                        <Form.Item {...formItemLayout} label={lang.calibratedY}>
                            <InputNumber {...getFieldProps('calibratedY', { initialValue: calibratedY })}></InputNumber>
                        </Form.Item>
                        <Form.Item {...formItemLayout} label={lang.calibratedZ}>
                            <InputNumber {...getFieldProps('calibratedZ', { initialValue: calibratedZ })}></InputNumber>
                        </Form.Item>
                        <Form.Item {...formItemLayout} label={lang.calibrationTime}>
                            <DatePicker showTime {...getFieldProps('operatedAt', { initialValue: operatedAt })} format="yyyy-MM-dd HH:mm:ss"/>
                        </Form.Item>
                    </Form>
                </div>
            </Modal>
        )
    }

    handleSubmitFormData(){
        const {onSave,onIsShowModal} = this.props;
        this.props.form.validateFields((errors, values) => {
            if(values.operatedAt){
                if(onSave) {
                    onSave(values);
                }
                if(onIsShowModal){
                    onIsShowModal(false);
                }
            }else{
                const {lang} = this.props;
                message.error(lang.addCalibrationTime);
            }
        });
    }

    handleCancelModal(){
        if(this.props.onIsShowModal){
            this.props.onIsShowModal(false);
        }
    }
}

export default reduxUtility.connectComponent({
    component: CalibrationFormModal,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});