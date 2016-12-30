import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Link} from 'react-router';
import {
    Button,
    Col,
    Form,
    message,
    Input,
    Row,
} from 'antd';

    const createForm = Form.create;
    const FormItem = Form.Item;

    class RegisterForm extends Component {
        render() {
            const {lang} = this.props;
            const {getFieldDecorator} = this.props.form;

            return (
                <Form ref="form" method="POST" onSubmit={this.__hFormSubmit.bind(this)}>
                    <FormItem label={lang.mailBox}>
                    {
                        getFieldDecorator("account", {
                            rules: [
                                {required: true,message:lang.emailFormatError},
                            ],
                        })(
                            <Input type="text"/>
                        )
                    }
                </FormItem>
                <FormItem label={lang.password}>
                    {
                        getFieldDecorator("password", {
                            rules: [
                                {required: true,message:lang.passwordNullError},
                            ],
                        })(
                            <Input type="password"/>
                        )
                    }
                </FormItem>
                <FormItem label={lang.organizationName}>
                    {
                        getFieldDecorator("organizationName", {
                            rules: [
                                {required: true,message:lang.organizationNullError},
                            ],
                        })(
                            <Input type="text"/>
                        )
                    }
                </FormItem>
                <FormItem label={lang.fullName}>
                    {getFieldDecorator("userName")(<Input type="text"/>)}
                </FormItem>
                <FormItem label={lang.phoneNum}>
                    {getFieldDecorator("mobile")(<Input type="text"/>)}
                </FormItem>
                <Row>
                    <Button type="primary" htmlType="submit">{lang.signup}</Button>
                </Row>
            </Form>
        )
    }

    __hFormSubmit(event) {
        const {lang} = this.props;
        event.preventDefault();

        this.props.form.validateFields((errors, values) => {
            let account = values["account"];
            let password = values["password"];
            let organizationName = values["organizationName"];
            const regEmail = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;
            if(!regEmail.test(account)){
                message.error(lang.emailFormatError);
                return;
            }
            if(!password){
                message.error(lang.passwordNullError);
                return;
            }
            if(!organizationName){
                message.error(lang.organizationNullError);
                return;
            }

            this.props.onSubmit(values);
        });
    }
}

RegisterForm = createForm()(RegisterForm);

class RegisterPage extends Component {
    render() {
        const {lang} = this.props;

        return (
            <div className="v-register-page">
                <div className="v-register-form-container">
                    <h2>{lang.login}</h2>
                    <RegisterForm lang={lang} onSubmit={this.__hSigninFormSubmit.bind(this)}/>
                    <div className="v-form-actions">
                        <Link to="/signin">{lang.registerPageJumpSigninPage}</Link>
                    </div>
                </div>
            </div>
        )
    }

    componentDidMount() {
        this.isMountedFlag = true;
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    __hSigninFormSubmit(values) {
        this.props.registerRequest(values, (error) => {
            if (error) {
                message.error(error.message);
                return;
            }
            this.props.clearError();
            this.context.router.push("/launchpad")
        });
    }
}

RegisterPage.contextTypes = {
    router: PropTypes.object.isRequired
};

export default reduxUtility.connectComponent({
    component: RegisterPage,
    stateProps: [
        'lang',
    ],
    actionProps: [
        'clearError',
        'registerRequest',
    ]
});
