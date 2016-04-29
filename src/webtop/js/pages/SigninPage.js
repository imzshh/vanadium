import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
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

class SigninForm extends Component {
    render() {
        const {lang} = this.props;
        const { getFieldProps, getFieldError, isFieldValidating } = this.props.form;
        const accountProps = getFieldProps("account", {
            rules: [
                { required: true },
            ],
        });
        const passwordProps = getFieldProps("password", {
            rules: [
                { required: true },
            ],
        });

        return (
            <Form ref="form" form={this.props.form} method="POST" onSubmit={this.__hFormSubmit.bind(this)}>
                <FormItem label={lang.account}>
                    <Input {...accountProps} type="text" />
                </FormItem>
                <FormItem label={lang.password}>
                    <Input {...passwordProps} type="password" />
                </FormItem>
                <Row>
                    <Button type="primary" htmlType="submit">{lang.ok}</Button>
                </Row>
            </Form>
        )
    }

    __hFormSubmit(event) {
        event.preventDefault();

        this.props.form.validateFields((errors, values) => {
            this.props.onSubmit(values);
        });
    }
}

SigninForm = createForm()(SigninForm);

class SigninPage extends Component {
    render() {
        const {lang} = this.props;

        return (
            <div className="v-mini-page">
                <div className="v-signin-form-container">
                    <h2>登录</h2>
                    <SigninForm lang={lang} onSubmit={this.__hSigninFormSubmit.bind(this)} />
                </div>
            </div>
        )
    }

    componentDidMount() {
    }

    componentWillReceiveProps(nextProps) {
    }

    __hSigninFormSubmit(values) {
        this.props.signinRequest(values, (error) => {
            if (error) {
                message.error(error.message);
                return;
            }

            console.log('signin ok')
            this.context.history.pushState(null, "/dashboard")
        });
    }
}

SigninPage.contextTypes = {
    history: PropTypes.object.isRequired
};


export default reduxUtility.connectComponent({
    component: SigninPage,
    stateProps: [
        'lang',
    ],
    actionProps: [
        'clearError',
        'signinRequest',
    ]
});
