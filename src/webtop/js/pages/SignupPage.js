import React, {Component,PropTypes} from 'react';
// import PropTypes from 'prop-types';
import * as reduxUtility from '../utilities/reduxUtility';
import {Link} from 'react-router';
import {
    Alert,
    Button,
    Col,
    Form,
    message,
    Input,
    Row,
} from 'antd';

    const createForm = Form.create;
    const FormItem = Form.Item;

    class SignupForm extends Component {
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

SignupForm = createForm()(SignupForm);

class SignupPage extends Component {
    render() {
        const {
            appState,
            lang
        } = this.props;

        if (!appState.appLoaded) {
            return null;
        }

        const {isEnterpriseVersion} = appState;

        return (
            <div className="v-signin-page">
                <div className="v-signin-form-container">
                    <div className="v-form-title">{lang.signup}</div>
                    {
                        isEnterpriseVersion &&
                        <Alert message={lang.msgSignupIsNotAllowedInEnterpriseVersion} type="warning" showIcon />
                    }
                    {
                        !isEnterpriseVersion &&
                        <SignupForm lang={lang} onSubmit={this.__hFormSubmit.bind(this)}/>
                    }
                    <div className="v-form-actions">
                        <Link to="/signin">{lang.registerPageJumpSigninPage}</Link>
                    </div>
                </div>
            </div>
        )
    }

    componentDidMount() {
        const {
            appState,
            loadAppInitialBootData
        } = this.props;

        if (!appState.appLoaded) {
            loadAppInitialBootData();
        }
    }

    __hFormSubmit(values) {
        this.props.registerRequest(values, (error) => {
            if (error) {
                message.error(error.message);
                return;
            }
            this.props.clearError();
            this.context.router.push("/parts")
        });
    }
}

SignupPage.contextTypes = {
    router: PropTypes.object.isRequired
};

export default reduxUtility.connectComponent({
    component: SignupPage,
    stateProps: [
        'appState',
        'lang',
    ],
    actionProps: [
        'clearError',
        'loadAppInitialBootData',
        'signupRequest',
    ]
});
