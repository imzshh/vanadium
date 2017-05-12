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

import LanguageSwitchBox from '../components/LanguageSwitchBox';

class SigninForm extends Component {
    render() {
        const {lang} = this.props;
        const {getFieldDecorator} = this.props.form;

        return (
            <Form ref="form" method="POST" onSubmit={this.__hFormSubmit.bind(this)}>
                <FormItem label={lang.account}>
                    {
                        getFieldDecorator("account", {
                            rules: [
                                {required: true},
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
                                {required: true},
                            ],
                        })(
                            <Input type="password"/>
                        )
                    }
                </FormItem>
                <Row>
                    <Button type="primary" htmlType="submit">{lang.signin}</Button>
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
            <div className="v-signin-page">
                <div className="v-signin-form-container">
                    <div className="v-language-switch-btn">
                        <LanguageSwitchBox type="menu"/>
                    </div>
                    <h2>{lang.login}</h2>
                    <SigninForm lang={lang} onSubmit={this.__hSigninFormSubmit.bind(this)}/>
                    <div className="v-form-actions">
                        <Link to="/register">{lang.signup}</Link>
                        <Link to="/retrievePassword">{lang.retrievePassword}</Link>
                    </div>
                </div>
            </div>
        )
    }

    componentDidMount() {
    }

    componentWillReceiveProps(nextProps) {
    }

    __hSigninFormSubmit(values) {
        const {loadAppInitialBootData,signinRequest} = this.props;
        signinRequest && signinRequest(values, (error) => {
            if (error) {
                message.error(error.message);
                return;
            }
            loadAppInitialBootData && loadAppInitialBootData((err) => {
                if (err) {
                    message.error(error.message);
                    return;
                }
                this.props.clearError();
                this.context.router.push("/parts");
            });
        });
    }
}

SigninPage.contextTypes = {
    router: PropTypes.object.isRequired
};

export default reduxUtility.connectComponent({
    component: SigninPage,
    stateProps: [
        'lang',
    ],
    actionProps: [
        'clearError',
        'signinRequest',
        'loadAppInitialBootData'
    ]
});
