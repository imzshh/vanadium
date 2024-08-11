/**
 * Created by benyue.liu on 2016/5/3.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';

import { editPwd } from '../apis/editPasswordApi';

import { Button, Form, Input, message } from 'antd';
const createForm = Form.create;
const FormItem = Form.Item;

class EditPasswordPage extends Component {
    constructor(props) {
        super(props);
        this.state = {
            oldPassword: '',
            newPassword: '',
            confirmPassword: '',
            isRequesting: false,
        };
    }

    render() {
        const { lang } = this.props;
        const { oldPassword, newPassword, confirmPassword, isRequesting } = this.state;

        const formItemLayout = {
            labelCol: { span: 5 },
            wrapperCol: { span: 18 },
        };
        const formItemLayoutNotLabel = {
            wrapperCol: { span: 18, offset: 5 },
        };

        return (
            <div className="v-only-form">
                <Form horizontal>
                    <FormItem {...formItemLayout} label={lang.passwordOld}>
                        <Input type="password" value={oldPassword} onChange={this.handlerPasswordOldChange.bind(this)} />
                    </FormItem>
                    <FormItem {...formItemLayout} label={lang.newPassword}>
                        <Input type="password" value={newPassword} onChange={this.handlerNewPasswordChange.bind(this)} />
                    </FormItem>
                    <FormItem {...formItemLayout} label={lang.confirmPassword}>
                        <Input type="password" value={confirmPassword} onChange={this.handlerConfirmPasswordChange.bind(this)} />
                    </FormItem>
                    <FormItem {...formItemLayoutNotLabel}>
                        <Button type="primary" loading={isRequesting} disabled={isRequesting} onClick={this.handlerEdit.bind(this)}>
                            {lang.menuItemEdit}
                        </Button>
                    </FormItem>
                </Form>
            </div>
        );
    }

    componentDidMount() {
        this.isMountedFlag = true;
    }

    componentWillUnmount() {
        this.isMountedFlag = false;
    }

    handlerPasswordOldChange(e) {
        this.setState({
            oldPassword: e.target.value,
        });
    }
    handlerNewPasswordChange(e) {
        this.setState({
            newPassword: e.target.value,
        });
    }
    handlerConfirmPasswordChange(e) {
        this.setState({
            confirmPassword: e.target.value,
        });
    }

    handlerEdit() {
        const { lang } = this.props;
        const { oldPassword, newPassword, confirmPassword } = this.state;

        if (oldPassword) {
            if (newPassword === confirmPassword) {
                const options = {
                    oldPassword: oldPassword,
                    newPassword: confirmPassword,
                };
                this.setState(
                    {
                        isRequesting: true,
                    },
                    () => {
                        this.changePassWordRequest(options);
                    },
                );
            } else {
                message.error(lang.twoPasswordsDiffer);
            }
        } else {
            message.error(lang.oldPasswordNotNull);
        }
    }

    changePassWordRequest(options) {
        editPwd(options)
            .then(({ response, body }) => {
                if (this.isMountedFlag) {
                    this.setState({
                        oldPassword: '',
                        newPassword: '',
                        confirmPassword: '',
                        isRequesting: false,
                    });
                    const { lang } = this.props;
                    message.success(lang.passwordChangedSuccessfully);
                }
            })
            .catch((err) => {
                if (this.isMountedFlag) {
                    this.setState({
                        isRequesting: false,
                    });
                    this.props.setError(err);
                }
            });
    }
}

EditPasswordPage = createForm()(EditPasswordPage);

export default reduxUtility.connectComponent({
    component: EditPasswordPage,
    stateProps: ['lang'],
    actionProps: ['setError'],
});
