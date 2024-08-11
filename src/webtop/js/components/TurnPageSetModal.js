/**
 * Created by Administrator on 2016-7-22.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';

import ModalControl from './ModalControl';
import { Button, message, Form, InputNumber, Checkbox, Modal, Table } from 'antd';
const FormItem = Form.Item;

class TurnPageSetModal extends Component {
    render() {
        const { lang, visible, isAuto, second } = this.props;
        const formItemLayout = {
            labelCol: { span: 9 },
            wrapperCol: { span: 14 },
        };
        const { getFieldDecorator } = this.props.form;
        return (
            <ModalControl
                maskClosable={false}
                title={lang.turnPageSet}
                visible={visible}
                onOk={this.handleSureFormSettingValue.bind(this)}
                onCancel={this.handleHideModal.bind(this)}
            >
                <Form horizontal>
                    <FormItem {...formItemLayout} label={lang.autoTurnPage}>
                        {getFieldDecorator('isAuto', { valuePropName: 'checked', initialValue: isAuto })(<Checkbox></Checkbox>)}
                    </FormItem>
                    <FormItem {...formItemLayout} label={lang.turnPageTimeInterval}>
                        {getFieldDecorator('second', { initialValue: second })(<InputNumber min={0}></InputNumber>)}
                    </FormItem>
                </Form>
            </ModalControl>
        );
    }

    shouldComponentUpdate(nextProps, nextState) {
        const { visible, isAuto, second } = this.props;
        return visible != nextProps.visible || isAuto != nextProps.isAuto || second != nextProps.second;
    }

    handleSureFormSettingValue() {
        if (this.props.onChange) {
            this.props.form.validateFields((errors, values) => {
                this.props.onChange(values);
            });
        }
        if (this.props.onIsShowModal) {
            this.props.onIsShowModal(false);
        }
    }

    handleHideModal() {
        if (this.props.onIsShowModal) {
            this.props.onIsShowModal(false);
        }
    }
}

TurnPageSetModal = Form.create()(TurnPageSetModal);

export default reduxUtility.connectComponent({
    component: TurnPageSetModal,
    stateProps: ['lang'],
    actionProps: [],
});
