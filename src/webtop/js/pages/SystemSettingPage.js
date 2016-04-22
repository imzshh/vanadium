/**
 * Created by benyue.liu on 2016/4/19.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Button,Row,Col,Form,Input,Collapse,Switch} from 'antd';

const Panel = Collapse.Panel;
const createForm = Form.create;
const FormItem = Form.Item;

class SystemSettingForm extends Component {
    render() {
        const {lang,systemSettings} = this.props;
        const { getFieldProps, getFieldError, isFieldValidating } = this.props.form;
        const formItemLayout = {
            labelCol: { span: 7 },
            wrapperCol: { span: 16 ,offset:1}
        };
        if (!systemSettings.length) {
            return null;
        }
        var obj = {};
        systemSettings.forEach(setting => {
            let stst_key = setting.key;
            if(stst_key){
                obj[stst_key] = setting.value;
            }
        });
        const smtpServerProps =  getFieldProps('smtp_server', {
            initialValue:obj.smtp_server
        });
        const smtpPortProps =  getFieldProps('smtp_port', {
            initialValue:obj.smtp_port
        });
        const smtpEnableSslProps =  getFieldProps('smtp_enable_ssl', {
            valuePropName:{
                checked:obj.smtp_enable_ssl=='true'
            }
        });
        const smtpUserNameProps =  getFieldProps('smtp_user_name', {
            initialValue:obj.smtp_user_name
        });
        const smtpasswordProps =  getFieldProps('smtp_password', {
            initialValue:obj.smtp_password
        });
        const smtpEmailProps =  getFieldProps('smtp_email', {
            initialValue:obj.smtp_email
        });
        const smtpDisplayNameProps =  getFieldProps('smtp_display_name', {
            initialValue:obj.smtp_display_name
        });
        const smsPortProps =  getFieldProps('sms_port', {
            initialValue:obj.sms_port
        });
        const smsBaudRateProps =  getFieldProps('sms_baud_rate', {
            initialValue:obj.sms_baud_rate
        });
        const measurementFilesBackupLocationProps =  getFieldProps('measurement_files_backup_location', {
            initialValue:obj.measurement_files_backup_location
        });

        return (
            <Form ref="form" method="POST" form={this.props.form} onSubmit={this._handlerFormSubmit.bind(this)}>
                <Row>
                    <Collapse defaultActiveKey={['1','2','3']}>
                        <Panel header={lang.smtpSetting} key='1'>
                            <Row type="flex" justify="start">
                                <Col span="20">
                                    <FormItem label={lang.smtpServer} {...formItemLayout}>
                                        <Input  {...smtpServerProps} type="text" />
                                    </FormItem>
                                </Col>
                            </Row>
                            <Row type="flex" justify="start">
                                <Col span="20">
                                    <FormItem label={lang.smtpPort} {...formItemLayout}>
                                        <Input {...smtpPortProps} type="text"/>
                                    </FormItem>
                                </Col>
                            </Row>
                            <Row type="flex" justify="start">
                                <Col span="20">
                                    <FormItem label={lang.smtpEnableSsl} {...formItemLayout} required>
                                        <Switch  {...smtpEnableSslProps}/>
                                    </FormItem>
                                </Col>
                            </Row>
                            <Row type="flex" justify="start">
                                <Col span="20">
                                    <FormItem label={lang.smtpUserName} {...formItemLayout}>
                                        <Input  {...smtpUserNameProps} type="text"/>
                                    </FormItem>
                                </Col>
                            </Row>
                            <Row type="flex" justify="start">
                                <Col span="20">
                                    <FormItem label={lang.smtpPassword} {...formItemLayout}>
                                        <Input  {...smtpasswordProps} type="password"/>
                                    </FormItem>
                                </Col>
                            </Row>
                            <Row type="flex" justify="start">
                                <Col span="20">
                                    <FormItem label={lang.smtpEmail} {...formItemLayout}>
                                        <Input  {...smtpEmailProps} type="text"/>
                                    </FormItem>
                                </Col>
                            </Row>
                            <Row type="flex" justify="start">
                                <Col span='20'>
                                    <FormItem label={lang.smtpDisplayName} {...formItemLayout}>
                                        <Input  {...smtpDisplayNameProps} type="text"/>
                                    </FormItem>
                                </Col>
                                <Col span='4'>
                                    <Button type="primary" htmlType="button">{lang.test}</Button>
                                </Col>
                            </Row>
                        </Panel>
                        <Panel header={lang.smsSetting} key='2'>
                            <Row type="flex" justify="start">
                                <Col span="20">
                                    <FormItem label={lang.smsPort} {...formItemLayout}>
                                        <Input {...smsPortProps} type="text"/>
                                    </FormItem>
                                </Col>
                            </Row>
                            <Row type="flex" justify="start">
                                <Col span='20'>
                                    <FormItem label={lang.smsBaudRate} {...formItemLayout}>
                                        <Input  {...smsBaudRateProps} type="text"/>
                                    </FormItem>
                                </Col>
                                <Col span='4'>
                                    <Button type="primary" htmlType="button">{lang.test}</Button>
                                </Col>
                            </Row>
                        </Panel>
                        <Panel header={lang.otherSetting} key='3'>
                            <Row type="flex" justify="start">
                                <Col span='20'>
                                    <FormItem label={lang.measurementFilesBackupLocation} {...formItemLayout}>
                                        <Input {...measurementFilesBackupLocationProps} type="text"/>
                                    </FormItem>
                                </Col>
                                <Col span='4'>
                                    <Button type="primary" htmlType="button">{lang.select}</Button>
                                </Col>
                            </Row>
                        </Panel>
                    </Collapse>
                </Row>
                <Row type="flex" justify="end">
                    <Col span='4'>
                        <Button type="primary" htmlType="submit">{lang.save}</Button>
                    </Col>
                    <Col span='4'>
                        <Button type="primary">{lang.cancel}</Button>
                    </Col>
                </Row>
            </Form>
        )
    }
    _handlerFormSubmit(e){
        e.preventDefault();

        this.props.form.validateFields((errors, values) => {
            this.props.onSubmit(values);
        });
    }
}

SystemSettingForm = createForm()(SystemSettingForm);

class SystemSettingPage extends Component{
    render() {
        const {lang,systemSettings} = this.props;
        return (
            <div className="v-mini-page">
                <h2>{lang.systemSet}</h2>
                <SystemSettingForm lang={lang} systemSettings={systemSettings} onSubmit={this.__hSystemSettingFormSubmit.bind(this)}/>
            </div>
            )
    }
    __hSystemSettingFormSubmit(values) {
        let formArray = [
            {key:'smtp_server',value:values.smtp_server},
            {key:'smtp_port',value:values.smtp_port},
            {key:'smtp_enable_ssl',value:values.smtp_enable_ssl},
            {key:'smtp_user_name',value:values.smtp_user_name},
            {key:'smtp_password',value:values.smtp_password},
            {key:'smtp_email',value:values.smtp_email},
            {key:'smtp_display_name',value:values.smtp_display_name},
            {key:'sms_port',value:values.sms_port},
            {key:'sms_baud_rate',value:values.sms_baud_rate},
            {key:'measurement_files_backup_location',value:values.measurement_files_backup_location},
        ];
        //let formData = {'systemSettings':formArray};
        this.props.systemSettingFormSubmitRequest(formArray);
    }
    componentWillMount() {
        this.props.listSystemSettingRequest();
    }

    componentWillReceiveProps(nextProps) {
    }
}

SystemSettingPage.contextTypes = {
    history: PropTypes.object.isRequired
};


export default reduxUtility.connectComponent({
    component: SystemSettingPage,
    stateProps: [
        'lang',
        'systemSettings'
    ],
    actionProps: [
        'clearError',
        'listSystemSettingRequest',
        'systemSettingFormSubmitRequest'
    ]
});