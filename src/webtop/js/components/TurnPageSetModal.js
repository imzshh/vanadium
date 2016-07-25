/**
 * Created by Administrator on 2016-7-22.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Button,message,Form,InputNumber,Checkbox,Modal,Table} from 'antd';

const FormItem = Form.Item;

class TurnPageSetModal extends Component {

    render(){
        const {lang,visible,isAuto,second} = this.props;
        const formItemLayout = {
            labelCol: { span: 8 },
            wrapperCol: { span: 14,offset:1}
        };
        const { getFieldProps } = this.props.form;
        return (
            <Modal title={lang.turnPageSet} visible={visible} onOk={this.handleSureFormSettingValue.bind(this)} onCancel={this.handleHideModal.bind(this)}>
                <Form form={this.props.form} horizontal>
                    <FormItem {...formItemLayout} label={lang.autoTurnPage}>
                        <Checkbox {...getFieldProps('isAuto',{valuePropName: 'checked',initialValue: isAuto})}></Checkbox>
                    </FormItem>
                    <FormItem {...formItemLayout} label={lang.turnPageTimeInterval}>
                        <InputNumber  min={0} {...getFieldProps('second',{initialValue: second})}></InputNumber>
                    </FormItem>
                </Form>
            </Modal>
        )
    }

    handleSureFormSettingValue(){
        if(this.props.onChange){
            this.props.form.validateFields((errors, values) => {
                this.props.onChange(values);
            });
        }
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

TurnPageSetModal = Form.create()(TurnPageSetModal);

export default reduxUtility.connectComponent({
    component: TurnPageSetModal,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});