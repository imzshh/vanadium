import React, {Component} from 'react';
import PropTypes from 'prop-types';
import * as apiUtility from '../utilities/apiUtility';
import * as reduxUtility from '../utilities/reduxUtility';
import {Link} from 'react-router';
import {
    Button,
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
                    <div className="v-language-switch-btn">
                        <LanguageSwitchBox type="menu"/>
                    </div>
                    <div className="v-form-title">{lang.login}</div>
                    <SigninForm lang={lang} onSubmit={this.__hSigninFormSubmit.bind(this)}/>
                    {
                        // 只对云服务版本开放注册和找回密码功能
                        !isEnterpriseVersion &&
                        <div className="v-form-actions">
                            <Link to="/signup">{lang.signup}</Link>
                            <Link to="/retrievePassword">{lang.retrievePassword}</Link>
                        </div>
                    }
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

    __hSigninFormSubmit(values) {
        const {loadAppInitialBootData,signinRequest} = this.props;
        signinRequest && signinRequest(values, (error) => {
            if (error) {
                message.error(error.message);
                return;
            }

            loadAppInitialBootData({forceLoad: true}, (err) => {
                if (err) {
                    message.error(err.message);
                    return;
                }
                const { returnUrl } = apiUtility.getParams() || {};
                if(returnUrl){
                    window.location.href = returnUrl;
                    return;
                }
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
        'appState',
        'lang',
    ],
    actionProps: [
        'clearError',
        'signinRequest',
        'loadAppInitialBootData'
    ]
});
