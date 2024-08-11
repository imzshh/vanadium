/**
 * Created by benyue.liu on 2016/12/6.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as accountApi from '../apis/accountApi';

import ModalControl from './ModalControl';
import { Form, Modal, Input, message, Icon, Button } from 'antd';
const FormItem = Form.Item;
let uuid = 0;
class InvitationModal extends Component {
    constructor(props) {
        super(props);
        this.state = {
            isLoading: false,
        };
    }
    remove(value) {
        const { form } = this.props;
        const keys = form.getFieldValue('keys');
        if (keys.length == 1) {
            return;
        }
        form.setFieldsValue({
            keys: keys.filter((key) => key != value.k),
        });
    }

    add() {
        uuid++;
        const { form } = this.props;
        const keys = form.getFieldValue('keys');
        const nextKeys = keys.concat(uuid);
        form.setFieldsValue({
            keys: nextKeys,
        });
    }

    render() {
        const { lang, visible } = this.props;
        const { getFieldDecorator, getFieldValue } = this.props.form;
        const { isLoading } = this.state;
        const formItemLayout = {
            labelCol: { span: 6 },
            wrapperCol: { span: 18 },
        };
        const formItemLayoutWithOutLabel = {
            wrapperCol: { span: 18, offset: 6 },
        };
        const keys = getFieldValue('keys') || [];
        const formItems = keys.map((k, index) => {
            return (
                <FormItem {...(index === 0 ? formItemLayout : formItemLayoutWithOutLabel)} label={index === 0 ? lang.mailBox : ''} required={false} key={k}>
                    {getFieldDecorator(`names-${k}`, {
                        validateTrigger: ['onChange', 'onBlur'],
                        rules: [
                            {
                                required: true,
                                whitespace: true,
                                message: lang.emailFormatError,
                            },
                        ],
                    })(<Input placeholder={lang.pleaseInputEmail} style={{ width: '60%', marginRight: 8 }} />)}
                    <Icon className="dynamic-delete-button" type="minus-circle-o" disabled={keys.length === 1} onClick={this.remove.bind(this, { k })} />
                </FormItem>
            );
        });
        return (
            <ModalControl
                maskClosable={false}
                title={lang.invitation}
                visible={visible}
                onOk={this.handleSureFormData.bind(this)}
                onCancel={this.handleCancelModal.bind(this)}
                okText={lang.sendInviteEmail}
                confirmLoading={isLoading}
            >
                <Form horizontal className="v-margin-top">
                    {formItems}
                    <FormItem {...formItemLayoutWithOutLabel}>
                        <Button type="dashed" onClick={this.add.bind(this)} style={{ width: '60%' }}>
                            <Icon type="plus" /> {lang.inviteMore}
                        </Button>
                    </FormItem>
                </Form>
            </ModalControl>
        );
    }

    componentDidMount() {
        const { lang } = this.props;
        this.props.form.setFieldsValue({
            keys: [0],
        });
        this.isMountedFlag = true;
    }

    componentWillUnmount() {
        this.isMountedFlag = false;
    }

    handleSureFormData() {
        const { lang, onHide } = this.props;
        const form = this.props.form;
        let emails = [];
        let emailsVerify = true;
        form.validateFields((errors, values) => {
            for (let key in values) {
                let value = values[key];
                if (!value) {
                    message.error(lang.emailFormatError);
                    emailsVerify = false;
                    return;
                }
                const regEmail = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;
                if (!regEmail.test(value)) {
                    message.error(lang.emailFormatError);
                    return;
                }
                emails.push(value);
            }
        });
        if (!emailsVerify || emails.length <= 0) {
            return;
        }
        let datas = { emails: emails };
        this.setState({ isLoading: true });
        accountApi
            .invitation(datas)
            .then(({ response, body }) => {
                if (this.isMountedFlag) {
                    this.setState({
                        isLoading: false,
                    });
                    message.success(lang.invitationSuccessful, 5);
                    onHide();
                }
            })
            .catch((err) => {
                if (this.isMountedFlag) {
                    this.setState({ isLoading: false });
                    message.error(err.message);
                    onHide();
                }
            });
    }

    handleCancelModal() {
        const { onHide } = this.props;
        onHide();
    }
}

InvitationModal = Form.create()(InvitationModal);
export default reduxUtility.connectComponent({
    component: InvitationModal,
    stateProps: ['lang'],
    actionProps: [],
});
