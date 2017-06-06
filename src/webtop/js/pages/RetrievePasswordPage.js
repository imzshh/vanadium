import React, {Component,PropTypes} from 'react';
// import PropTypes from 'prop-types';
import * as reduxUtility from '../utilities/reduxUtility';
import {Link} from 'react-router';
import * as accountApi from  '../apis/accountApi';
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

class FindPasswordForm extends Component {

    render() {
        const {lang,isLoading} = this.props;
        const {getFieldDecorator} = this.props.form;

        return (
            <Form ref="form" method="POST" onSubmit={this.__hFormSubmit.bind(this)}>
                <FormItem label={lang.mailBox}>
                    {
                        getFieldDecorator("email", {
                            rules: [
                                {required: true,type:"email",message:lang.emailFormatError},
                            ],
                        })(
                            <Input type="text"/>
                        )
                    }
                </FormItem>
                <Row>
                    <Button type="primary" htmlType="submit" loading={isLoading}>{lang.sendPasswordResetMail}</Button>
                </Row>
            </Form>
        )
    }

    __hFormSubmit(event) {
        const {lang} = this.props;
        event.preventDefault();

        this.props.form.validateFields((errors, values) => {
            let email = values["email"];
            const regEmail = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;
            if(!regEmail.test(email)){
                message.error(lang.emailFormatError);
                return;
            }
            this.props.onSubmit(values);
        });
    }
}

FindPasswordForm = createForm()(FindPasswordForm);

class RetrievePasswordPage extends Component {

        constructor(props) {
            super(props);
            this.state = {
                sendEmailSuccessful:false,
                isLoading:false,
            };
    }


    render() {
         const {
            appState,
            lang
        } = this.props;

        if (!appState.appLoaded) {
            return null;
        }

        const {isEnterpriseVersion} = appState;
        const {sendEmailSuccessful,isLoading} = this.state;

        return (
            <div className="v-signin-page">
                <div className="v-signin-form-container">
                    {
                        isEnterpriseVersion &&
                        <Alert message={lang.msgRetrievePasswordIsNotAllowedInEnterpriseVersion} type="warning" showIcon />
                    }
                    {
                        !isEnterpriseVersion &&
                        !sendEmailSuccessful &&
                        <FindPasswordForm lang={lang} isLoading={isLoading} onSubmit={this.__hFindPasswordFormSubmit.bind(this)}/>
                    }
                    {
                        sendEmailSuccessful &&
                        <Alert message={lang.sendEmailSuccessfulL} type="success" showIcon />
                    }
                    <div className="v-form-actions">
                        <Link to="/signin">{lang.backSignin}</Link>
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

    __hFindPasswordFormSubmit(values) {
        this.setState({isLoading : true});
        accountApi.retrievePassword(values).then(({response, body}) => {
            this.setState({
                sendEmailSuccessful: true,
                isLoading :false,
            });
        }).catch(err => {
            this.setState({isLoading : false});
            message.error(err.message);
        });
    }
}

RetrievePasswordPage.contextTypes = {
    router: PropTypes.object.isRequired
};

export default reduxUtility.connectComponent({
    component: RetrievePasswordPage,
    stateProps: [
        'appState',
        'lang',
    ],
    actionProps: [
        'clearError',
        'loadAppInitialBootData',
    ]
});
