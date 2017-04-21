/**
 * Created by Administrator on 2016-7-27.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Button,Form,Modal,InputNumber,Input,DatePicker,message} from 'antd';
import moment from 'moment';

class AdjustmentFormModal extends Component {

    render(){
        const {lang,visible,formType,data} = this.props;
        let shimAdjustedX = null,shimAdjustedY = null,shimAdjustedZ = null,operatedAt = undefined,operatorName = '',reason = '',
            nextCycleCode = '',shimTotalX = null,shimTotalY = null,shimTotalZ = null,modalTitle = lang.addAdjustmentRecordOfFixture;
        if(formType == 'edit'){
            modalTitle = lang.exitAdjustmentRecordOfFixture;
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
        const {getFieldDecorator} = this.props.form;
        const formItemLayout = {
            labelCol: { span: 8 },
            wrapperCol: { span: 12}
        };
        return (
            <Modal maskClosable={false} title={modalTitle} visible={visible} onOk={this.handleSubmitFormData.bind(this)} onCancel={this.handleCancelModal.bind(this)}>
                <div className="v-modal-body-padding">
                    <Form horizontal>
                        <Form.Item {...formItemLayout} label={lang.operator}>
                            {getFieldDecorator('operatorName', { initialValue: operatorName })(
                                <Input />
                            )}
                        </Form.Item>
                        <Form.Item {...formItemLayout} label={lang.shimAdjustedX}>
                            {getFieldDecorator('shimAdjustedX', { initialValue: shimAdjustedX })(
                                <InputNumber step={0.1}/>
                            )}
                        </Form.Item>
                        <Form.Item {...formItemLayout} label={lang.shimAdjustedY}>
                            {getFieldDecorator('shimAdjustedY', { initialValue: shimAdjustedY })(
                                <InputNumber step={0.1}/>
                            )}
                        </Form.Item>
                        <Form.Item {...formItemLayout} label={lang.shimAdjustedZ}>
                            {getFieldDecorator('shimAdjustedZ', { initialValue: shimAdjustedZ })(
                                <InputNumber step={0.1}/>
                            )}
                        </Form.Item>
                        <Form.Item {...formItemLayout} label={lang.shimTotalX}>
                            {getFieldDecorator('shimTotalX', { initialValue: shimTotalX })(
                                <InputNumber min={0} step={0.1}/>
                            )}
                        </Form.Item>
                        <Form.Item {...formItemLayout} label={lang.shimTotalY}>
                            {getFieldDecorator('shimTotalY', { initialValue: shimTotalY })(
                                <InputNumber min={0} step={0.1}/>
                            )}
                        </Form.Item>
                        <Form.Item {...formItemLayout} label={lang.shimTotalZ}>
                            {getFieldDecorator('shimTotalZ', { initialValue: shimTotalZ })(
                                <InputNumber min={0} step={0.1}/>
                            )}
                        </Form.Item>
                        <Form.Item {...formItemLayout} label={lang.adjustmentReason}>
                            {getFieldDecorator('reason', { initialValue: reason })(
                                <Input type='textarea' />
                            )}
                        </Form.Item>
                        <Form.Item {...formItemLayout} label={lang.code}>
                            {getFieldDecorator('nextCycleCode', { initialValue: nextCycleCode })(
                                <Input />
                            )}
                        </Form.Item>
                        <Form.Item {...formItemLayout} label={lang.adjustmentTime}>
                            {getFieldDecorator('operatedAt', { initialValue: operatedAt ? moment(operatedAt,"YYYY-MM-DD HH:mm:ss") : operatedAt })(
                                <DatePicker showTime format="YYYY-MM-DD HH:mm:ss"/>
                            )}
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
                    values.operatedAt = values.operatedAt.format("YYYY-MM-DD HH:mm:ss");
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
        const {onIsShowModal} = this.props;
        if(onIsShowModal){
            onIsShowModal(false);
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