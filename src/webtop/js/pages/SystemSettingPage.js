/**
 * Created by benyue.liu on 2016/4/19.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Button,Row,Col,Form,Input,Collapse,Switch,Upload,message,Modal} from 'antd';
import {sysSetFormSubmit,mobileNoSendTestSubmit,emailSendTestSubmit} from '../apis/systemSettingApi'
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
        const mesTest = getFieldProps('mesTest', {
            initialValue:''
        });
        const emailTest = getFieldProps('emailTest', {
            initialValue:''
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
                                    <Button type="primary" htmlType="button" onClick={this.emailNoTest.bind(this)}>{lang.test}</Button>
                                    <Modal title="测试邮箱收件人" visible={this.state.emailVisible}
                                           onOk={this.handleEmailAddrSendClick.bind(this)} onCancel={this.handleEmailCancel.bind(this)}>
                                        <Input  type="text" {...emailTest}/>
                                    </Modal>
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
                                    <Button type="primary" htmlType="button" onClick={this.mobileNoTest.bind(this)}>{lang.test}</Button>
                                    <Modal title="测试短信接收人手机号" visible={this.state.mesVisible}
                                           onOk={this.handleMobileNoSendClick.bind(this)} onCancel={this.handleMesCancel.bind(this)}>
                                        <Input  type="email" {...mesTest}/>
                                    </Modal>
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
                            </Row>
                        </Panel>
                    </Collapse>
                </Row>
                <Row type="flex" justify="end" style={{marginTop:'1em'}}>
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

    constructor(props){
        super(props);
        this.state = {
            emailVisible: false,
            mesVisible:false
        }
    }

    _handlerFormSubmit(e){
        e.preventDefault();
        this.props.form.validateFields((errors, values) => {
            this.props.onSubmit(values);
        });
    }

    handleMesCancel(){
        this.setState({
            mesVisible: false
        });
    }

    handleEmailCancel(){
        this.setState({
            emailVisible: false
        });
    }

    handleEmailAddrSendClick(){
        let propsForm = this.props.form;
        let SendTo = propsForm.getFieldValue("emailTest");
        let SmtpServer  = propsForm.getFieldValue("smtp_server");
        let SmtpPort  = propsForm.getFieldValue("smtp_port");
        let SmtpEnableSsl = propsForm.getFieldValue("smtp_enable_ssl");
        let SmtpUserName = propsForm.getFieldValue("smtp_user_name");
        let SmtpPassword = propsForm.getFieldValue("smtp_password");
        let SmtpEmail = propsForm.getFieldValue("smtp_email");
        let SmtpSenderName = propsForm.getFieldValue("smtp_display_name");
        console.log(SmtpEnableSsl);
        let regEmail = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;
        if(!regEmail.test(SendTo)){
            message.error('指定字符串与电子邮箱地址所需求的形式不符');
            return;
        }
        let options = {
            SendTo:SendTo,
            SmtpServer:SmtpServer,
            SmtpPort:SmtpPort,
            SmtpEnableSsl:SmtpEnableSsl,
            SmtpUserName:SmtpUserName,
            SmtpPassword:SmtpPassword,
            SmtpEmail:SmtpEmail,
            SmtpSenderName:SmtpSenderName
        };
        emailSendTestSubmit(options).then(({response, body}) => {
            const isSuccess = body.isSuccess;
            if(isSuccess){
                this.setState({
                    emailVisible: false
                });
            }else{
                message.error('指定字符串与电子邮箱地址所需求的形式不符');
            }
        }).catch(err => {
            console.log(err);
        });
    }

    handleMobileNoSendClick(){
        let propsForm = this.props.form;
        let SendTo = propsForm.getFieldValue("mesTest");
        let SmsPort = propsForm.getFieldValue("sms_port");
        let SmsBaudRate = propsForm.getFieldValue("sms_baud_rate");
        let regMobileNo = /^(13[0-9]|15[012356789]|17[678]|18[0-9]|14[57])[0-9]{8}$/;
        if(!regMobileNo.test(SendTo)){
            message.error('手机号码格式不符');
            return;
        }
        let options = {
            SendTo:SendTo,
            SmsPort:SmsPort,
            SmsBaudRate:SmsBaudRate
        };

        mobileNoSendTestSubmit(options).then(({response, body}) => {
            const isSuccess = body.isSuccess;
            if(isSuccess){
                this.setState({
                    mesVisible: false
                });
            }else{
                message.error('短信服务无法启动');
            }
        }).catch(err => {
            console.log(err);
        });
    }

    mobileNoTest(){
        this.setState({
            mesVisible: true
        });
    }

     emailNoTest(){
         this.setState({
             emailVisible: true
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
        console.log(formArray);
        sysSetFormSubmit({systemSettings: formArray}).then(({response, body}) => {
            message.success("系统设置修改成功!");
        }).catch(err => {
            console.log(err);
        });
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
        'systemSettings',
        'IsSuccess'
    ],
    actionProps: [
        'clearError',
        'listSystemSettingRequest'
    ]
});