/**
 * Created by benyue.liu on 2016/4/19.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtopUtility from '../utilities/webtopUtility';
import { saveSystemSettings, testSmsSetting, testEmailSetting } from '../apis/systemSettingApi';

import ModalControl from '../components/ModalControl';
import { Button, Form, Input, Collapse, Switch, Upload, message, Modal } from 'antd';
const Panel = Collapse.Panel;
const createForm = Form.create;
const FormItem = Form.Item;

class SystemSettingForm extends Component {
    constructor(props) {
        super(props);
        this.state = {
            emailVisible: false,
            mesVisible: false,
        };
    }

    render() {
        const { lang, systemSettings } = this.props;
        const { getFieldDecorator } = this.props.form;
        const formItemLayout = {
            labelCol: { span: 8 },
            wrapperCol: { span: 16 },
        };
        const formActionLayout = {
            wrapperCol: { span: 16, offset: 8 },
        };
        if (!systemSettings) {
            return null;
        }
        var obj = {};
        systemSettings.forEach((setting) => {
            let stst_key = setting.name;
            if (stst_key) {
                obj[stst_key] = setting.value;
            }
        });

        return (
            <div className="v-main-form">
                <Form horizontal ref="form" method="POST" onSubmit={this._handlerFormSubmit.bind(this)}>
                    <div className="v-form-group">
                        <div className="v-form-group-title">{lang.smtpSetting}</div>
                        <div className="v-form-group-actions">
                            <Button htmlType="button" onClick={this.emailNoTest.bind(this)}>
                                {lang.test}
                            </Button>
                            <ModalControl
                                maskClosable={false}
                                title={lang.testEmailRecipients}
                                visible={this.state.emailVisible}
                                onOk={this.handleEmailAddrSendClick.bind(this)}
                                onCancel={this.handleEmailCancel.bind(this)}
                            >
                                <div className="v-modal-body-padding">
                                    {getFieldDecorator('emailTest', {
                                        initialValue: '',
                                    })(<Input type="text" />)}
                                </div>
                            </ModalControl>
                        </div>
                    </div>
                    <FormItem label={lang.smtpServer} {...formItemLayout}>
                        {getFieldDecorator('smtp_server', {
                            initialValue: obj.smtp_server,
                        })(<Input type="text" />)}
                    </FormItem>
                    <FormItem label={lang.smtpPort} {...formItemLayout}>
                        {getFieldDecorator('smtp_port', {
                            initialValue: obj.smtp_port,
                        })(<Input type="text" />)}
                    </FormItem>
                    <FormItem label={lang.smtpEnableSsl} {...formItemLayout}>
                        {getFieldDecorator('smtp_enable_ssl', {
                            valuePropName: 'checked',
                            initialValue: obj.smtp_enable_ssl == 'true',
                        })(<Switch />)}
                    </FormItem>
                    <FormItem label={lang.smtpUserName} {...formItemLayout}>
                        {getFieldDecorator('smtp_user_name', {
                            initialValue: obj.smtp_user_name,
                        })(<Input type="text" />)}
                    </FormItem>
                    <FormItem label={lang.smtpPassword} {...formItemLayout}>
                        {getFieldDecorator('smtp_password', {
                            initialValue: obj.smtp_password,
                        })(<Input type="password" />)}
                    </FormItem>
                    <FormItem label={lang.smtpEmail} {...formItemLayout}>
                        {getFieldDecorator('smtp_email', {
                            initialValue: obj.smtp_email,
                        })(<Input type="text" />)}
                    </FormItem>
                    <FormItem label={lang.smtpDisplayName} {...formItemLayout}>
                        {getFieldDecorator('smtp_display_name', {
                            initialValue: obj.smtp_display_name,
                        })(<Input type="text" />)}
                    </FormItem>

                    <div className="v-form-group">
                        <div className="v-form-group-title">{lang.smsSetting}</div>
                        <div className="v-form-group-actions">
                            <Button htmlType="button" onClick={this.mobileNoTest.bind(this)}>
                                {lang.test}
                            </Button>
                            <ModalControl
                                maskClosable={false}
                                title={lang.phoneNumOfTestMessageRecipients}
                                visible={this.state.mesVisible}
                                onOk={this.handleMobileNoSendClick.bind(this)}
                                onCancel={this.handleMesCancel.bind(this)}
                            >
                                <div className="v-modal-body-padding">
                                    {getFieldDecorator('mesTest', {
                                        initialValue: '',
                                    })(<Input type="email" />)}
                                </div>
                            </ModalControl>
                        </div>
                    </div>
                    <FormItem label={lang.smsPort} {...formItemLayout}>
                        {getFieldDecorator('sms_port', {
                            initialValue: obj.sms_port,
                        })(<Input type="text" />)}
                    </FormItem>
                    <FormItem label={lang.smsBaudRate} {...formItemLayout}>
                        {getFieldDecorator('sms_baud_rate', {
                            initialValue: obj.sms_baud_rate,
                        })(<Input type="text" />)}
                    </FormItem>

                    <div className="v-form-group">
                        <div className="v-form-group-title">{lang.otherSetting}</div>
                    </div>
                    <FormItem label={lang.measurementFilesBackupLocation} {...formItemLayout}>
                        {getFieldDecorator('measurement_files_backup_location', {
                            initialValue: obj.measurement_files_backup_location,
                        })(<Input type="text" />)}
                    </FormItem>
                    <FormItem {...formActionLayout}>
                        <Button type="primary" size="large" htmlType="submit">
                            {lang.save}
                        </Button>
                    </FormItem>
                </Form>
            </div>
        );
    }

    _handlerFormSubmit(e) {
        e.preventDefault();
        this.props.form.validateFields((errors, values) => {
            this.props.onSubmit(values);
        });
    }

    handleMesCancel() {
        this.setState({
            mesVisible: false,
        });
    }

    handleEmailCancel() {
        this.setState({
            emailVisible: false,
        });
    }

    handleEmailAddrSendClick() {
        const { lang, form } = this.props;
        form.validateFields((errors, values) => {
            const SendTo = values['emailTest'];
            const SmtpServer = values['smtp_server'];
            const SmtpPort = values['smtp_port'];
            const SmtpEnableSsl = values['smtp_enable_ssl'];
            const SmtpUserName = values['smtp_user_name'];
            const SmtpPassword = values['smtp_password'];
            const SmtpEmail = values['smtp_email'];
            const SmtpSenderName = values['smtp_display_name'];
            const regEmail = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;
            if (!regEmail.test(SendTo)) {
                message.error(lang.appointStringAndEmailAddressFormatUnconformity);
                return;
            }
            const options = {
                SendTo: SendTo,
                SmtpServer: SmtpServer,
                SmtpPort: SmtpPort,
                SmtpEnableSsl: SmtpEnableSsl,
                SmtpUserName: SmtpUserName,
                SmtpPassword: SmtpPassword,
                SmtpEmail: SmtpEmail,
                SmtpSenderName: SmtpSenderName,
            };
            this.testEmailRequest(options);
        });
    }

    testEmailRequest(options) {
        const { lang } = this.props;
        testEmailSetting(options)
            .then(({ response, body }) => {
                const isSuccess = body.isSuccess;
                if (isSuccess) {
                    this.setState({
                        emailVisible: false,
                    });
                } else {
                    message.error(lang.appointStringAndEmailAddressFormatUnconformity);
                }
            })
            .catch((err) => {
                this.props.setError(err);
            });
    }

    handleMobileNoSendClick() {
        const { lang, form } = this.props;
        form.validateFields((errors, values) => {
            const SendTo = values['mesTest'];
            const SmsPort = values['sms_port'];
            const SmsBaudRate = values['sms_baud_rate'];
            const regMobileNo = /^(13[0-9]|15[012356789]|17[678]|18[0-9]|14[57])[0-9]{8}$/;
            if (!regMobileNo.test(SendTo)) {
                message.error(lang.mpnFormatUnconformity);
                return;
            }
            const options = {
                SendTo: SendTo,
                SmsPort: SmsPort,
                SmsBaudRate: SmsBaudRate,
            };
            this.testSmsRequest(options);
        });
    }

    testSmsRequest(options) {
        const { lang } = this.props;
        testSmsSetting(options)
            .then(({ response, body }) => {
                const isSuccess = body.isSuccess;
                if (isSuccess) {
                    this.setState({
                        mesVisible: false,
                    });
                } else {
                    message.error(lang.serverOfSMSCannotStart);
                }
            })
            .catch((err) => {
                this.props.setError(err);
            });
    }

    mobileNoTest() {
        this.setState({
            mesVisible: true,
        });
    }

    emailNoTest() {
        this.setState({
            emailVisible: true,
        });
    }
}

SystemSettingForm = createForm()(SystemSettingForm);

class SystemSettingPage extends Component {
    render() {
        const { lang, systemSettings, appState } = this.props;

        const hasRight = webtopUtility.hasRightToPerformSystemAction(appState, 'systemSetting', 'manage');
        if (!hasRight) {
            return <div>No permission.</div>;
        }

        return <SystemSettingForm lang={lang} systemSettings={systemSettings} onSubmit={this.__hSystemSettingFormSubmit.bind(this)} />;
    }

    componentWillMount() {
        this.props.listSystemSettingRequest();
    }

    componentWillReceiveProps(nextProps) {}

    __hSystemSettingFormSubmit(values) {
        const { lang } = this.props;
        let formArray = [
            { name: 'smtp_server', value: values.smtp_server },
            { name: 'smtp_port', value: values.smtp_port },
            { name: 'smtp_enable_ssl', value: values.smtp_enable_ssl },
            { name: 'smtp_user_name', value: values.smtp_user_name },
            { name: 'smtp_password', value: values.smtp_password },
            { name: 'smtp_email', value: values.smtp_email },
            { name: 'smtp_display_name', value: values.smtp_display_name },
            { name: 'sms_port', value: values.sms_port },
            { name: 'sms_baud_rate', value: values.sms_baud_rate },
            { name: 'measurement_files_backup_location', value: values.measurement_files_backup_location },
        ];
        saveSystemSettings({ settings: formArray })
            .then(({ response, body }) => {
                message.success(lang.editSuccessfully);
            })
            .catch((err) => {
                this.props.setError(err);
            });
    }
}

export default reduxUtility.connectComponent({
    component: SystemSettingPage,
    stateProps: ['lang', 'appState', 'systemSettings'],
    actionProps: ['setError', 'listSystemSettingRequest'],
});
