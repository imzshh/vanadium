/**
 * Created by Administrator on 2016-7-27.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Button,Form,Modal,InputNumber,Input,DatePicker,message} from 'antd';

class AdjustmentFormModal extends Component {

    render(){
        const {lang,visible,formType,data} = this.props;
        let shimAdjustedX = null,shimAdjustedY = null,shimAdjustedZ = null,operatedAt = undefined,operatorName = '',reason = '',
            nextCycleCode = '',shimTotalX = null,shimTotalY = null,shimTotalZ = null,modalTitle = lang.addCalibrationRecordOfFixture;
        if(formType == 'edit'){
            modalTitle = lang.exitCalibrationRecordOfFixture;
            if(data){
                shimAdjustedX = data.shimAdjustedX;
                shimAdjustedY = data.shimAdjustedY;
                shimAdjustedZ = data.shimAdjustedZ;
                shimTotalX = data.shimTotalX;
                shimTotalY = data.shimTotalY;
                shimTotalZ = data.shimTotalZ;
                reason = data.reason;
                nextCycleCode = data.nextCycleCode;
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
                        <Form.Item {...formItemLayout} label={lang.shimAdjustedX}>
                            <InputNumber {...getFieldProps('shimAdjustedX', { initialValue: shimAdjustedX })}></InputNumber>
                        </Form.Item>
                        <Form.Item {...formItemLayout} label={lang.shimAdjustedY}>
                            <InputNumber {...getFieldProps('shimAdjustedY', { initialValue: shimAdjustedY })}></InputNumber>
                        </Form.Item>
                        <Form.Item {...formItemLayout} label={lang.shimAdjustedZ}>
                            <InputNumber {...getFieldProps('shimAdjustedZ', { initialValue: shimAdjustedZ })}></InputNumber>
                        </Form.Item>
                        <Form.Item {...formItemLayout} label={lang.shimTotalX}>
                            <InputNumber {...getFieldProps('shimTotalX', { initialValue: shimTotalX })}></InputNumber>
                        </Form.Item>
                        <Form.Item {...formItemLayout} label={lang.shimTotalY}>
                            <InputNumber {...getFieldProps('shimTotalY', { initialValue: shimTotalY })}></InputNumber>
                        </Form.Item>
                        <Form.Item {...formItemLayout} label={lang.shimTotalZ}>
                            <InputNumber {...getFieldProps('shimTotalZ', { initialValue: shimTotalZ })}></InputNumber>
                        </Form.Item>
                        <Form.Item {...formItemLayout} label={lang.adjustmentReason}>
                            <Input type='textarea' {...getFieldProps('reason', { initialValue: reason })}></Input>
                        </Form.Item>
                        <Form.Item {...formItemLayout} label={lang.code}>
                            <Input {...getFieldProps('nextCycleCode', { initialValue: nextCycleCode })}></Input>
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
                if(onSave){
                    onSave(values);
                }
                if(onIsShowModal){
                    onIsShowModal(false);
                }
            }else{
                const {lang} = this.props;
                message.error(lang.addAdjustmentTime);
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
    component: AdjustmentFormModal,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});