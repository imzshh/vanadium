import React, {Component} from 'react';
import PropTypes from 'prop-types';
import * as reduxUtility from '../utilities/reduxUtility';
import * as accountApi from  '../apis/accountApi';
import * as apiUtility from '../utilities/apiUtility'

import {Button, Form, message, Input, Row,} from 'antd';
const FormItem = Form.Item;

class AccountActivationPage extends Component {

    constructor(props) {
        super(props);
        this.state = {
            organizationName:null,
            isLoading:false,
            inviterName:null,
            account:null,
        };
    }

    render() {
        const {lang} = this.props;
        const {getFieldDecorator} = this.props.form;
        const {isLoading, organizationName, inviterName, account} = this.state;

        return (
            <div className="v-signin-page">
                <div className="v-signin-form-container" style={{paddingBottom:'25px'}}>
                    <h2>{lang.login}</h2>
                    <div  style={{marginTop:'15px'}}>
                        {lang.inviteInformation(inviterName)}
                    </div>

                    <Form ref="form" method="POST">
                        <FormItem label={lang.mailBox}>
                            {
                                <Input type="text" disabled={true} value={account}/>
                            }
                        </FormItem>
                    <FormItem label={lang.organizationName}>
                        {
                            <Input type="text" disabled={true} value={organizationName}/>
                        }
                    </FormItem>

                    <FormItem label={lang.password}>
                        {
                            getFieldDecorator("password", {rules: [{required: true,message:lang.passwordNullError},],})(<Input type="password"/>)
                        }
                    </FormItem>

                    <FormItem label={lang.fullName}>
                        {getFieldDecorator("userName")(<Input type="text"/>)}
                    </FormItem>

                    <FormItem label={lang.phoneNum}>
                        {getFieldDecorator("mobile")(<Input type="text"/>)}
                    </FormItem>
                    <Row>
                        <Button type="primary" htmlType="submit" onClick={this.ActivationFormSubmit.bind(this)} loading={isLoading}>{lang.activeAccount}</Button>
                    </Row>
                </Form>
                </div>
            </div>
        )
    }

    componentDidMount() {
        const {lang} = this.props;
        this.isMountedFlag = true;
        const params = apiUtility.getParams();
        if(!params.key){
             message.error(lang.argumentsError);
            return;
        }
        let values = {"code":params.key};
         accountApi.getInvitationInformation(values).then(({response, body}) => {
            this.setState({
                organizationName :body.organizationName,
                inviterName : body.name,
                account : body.account
            });
        }).catch(err => {
            if(this.isMountedFlag){
                message.error(err.message);
            }
        });
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    ActivationFormSubmit() {
        const {lang, form} = this.props;
        const {organizationName, account} = this.state;

        form.validateFields((errors, values) => {
            if(!values.password){
                message.error(lang.passwordNullError);
                return;
            }
            const params = apiUtility.getParams();
            values.organizationName = organizationName;
            values.account = account;
            const options = {
                ActivateAcccount : values,
                Code : params.key,
            };
            this.handleActivateAccountRequest(options);
        });
    }

    handleActivateAccountRequest(options){
        const {setError, activateAccountRequest} = this.props;
        this.setState({
            isLoading : true
        },() => {
            activateAccountRequest(options, (error) => {
                this.setState({
                    isLoading :false,
                });
                if (error) {
                    setError(error);
                    return;
                }
                this.context.router.push("/parts")
            });
        });
    }
}

AccountActivationPage.contextTypes = {
    router: PropTypes.object.isRequired
};

AccountActivationPage = Form.create()(AccountActivationPage);

export default reduxUtility.connectComponent({
    component: AccountActivationPage,
    stateProps: [
        'lang',
    ],
    actionProps: [
        'setError',
        'activateAccountRequest',
    ]
});
