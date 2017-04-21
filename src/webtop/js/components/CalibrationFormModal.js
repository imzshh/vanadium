/**
 * Created by Administrator on 2016-7-26.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Form,Modal,InputNumber,Input,DatePicker,message} from 'antd';
import moment from "moment";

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
                        <Form.Item {...formItemLayout} label={lang.calibratedX}>
                            {getFieldDecorator('calibratedX', { initialValue: calibratedX })(
                                <InputNumber step={0.01}/>
                            )}
                        </Form.Item>
                        <Form.Item {...formItemLayout} label={lang.calibratedY}>
                            {getFieldDecorator('calibratedY', { initialValue: calibratedY })(
                                <InputNumber step={0.01}/>
                            )}
                        </Form.Item>
                        <Form.Item {...formItemLayout} label={lang.calibratedZ}>
                            {getFieldDecorator('calibratedZ', { initialValue: calibratedZ })(
                                <InputNumber step={0.01}/>
                            )}
                        </Form.Item>
                        <Form.Item {...formItemLayout} label={lang.calibrationTime}>
                            {getFieldDecorator('operatedAt', { initialValue: operatedAt ? moment(operatedAt,"YYYY-MM-DD HH:mm:ss") : null})(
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
                if(onSave) {
                    values.operatedAt = values.operatedAt.format("YYYY-MM-DD HH:mm:ss");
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
        const {onIsShowModal} = this.props;
        if(onIsShowModal){
            onIsShowModal(false);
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