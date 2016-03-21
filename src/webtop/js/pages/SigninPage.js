import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Link} from 'react-router';
import {
    ButtonInput,
    Input,
} from 'react-bootstrap';

class SigninPage extends Component {
    render() {
        const {lang} = this.props;

        return (
            <div className="v-mini-page">
                <div className="v-signin-form-container">
                    <h2>登录</h2>
                    <form className="form-horizontal" method="POST" onSubmit={this.__hFormSubmit.bind(this)}>
                        <Input type="text" ref="loginName" name="login_name" label={lang.account} labelClassName="col-xs-2" wrapperClassName="col-xs-6" />
                        <Input type="password" ref="password" name="password" label={lang.password} labelClassName="col-xs-2" wrapperClassName="col-xs-6" />
                        <ButtonInput type="submit" bsStyle="primary" wrapperClassName="col-xs-offset-2 col-xs-6" value={lang.ok} />
                    </form>
                </div>
            </div>
        )
    }

    componentDidMount() {
    }

    componentWillReceiveProps(nextProps) {
    }

    __hFormSubmit(event) {
        event.preventDefault();

        this.props.clearError();

        let model = {
            login_name: this.refs.loginName.getValue(),
            password: this.refs.password.getValue(),
        };

        this.props.signinRequest(model, (error) => {
            if (error) {
                alert((error && error.message) || error);
                return;
            }

            this.context.history.pushState(null, "/internalAccounts")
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
