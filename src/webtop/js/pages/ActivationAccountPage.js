import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Link} from 'react-router';
import * as accountApi from  '../apis/accountApi';
import * as apiUtility from '../utilities/apiUtility'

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

class ActivationAccountPage extends Component {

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
        const {isLoading,organizationName,inviterName,account} = this.state;
        return (
            <div className="v-register-page">
                <div className="v-register-form-container" style={{paddingBottom:'25px'}}>
                    <h2>{lang.login}</h2>
                    <div  style={{marginTop:'8px'}}>
                        <strong>{lang.inviteInformation(inviterName)}</strong>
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
        let values = {"code":params.key}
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
        const {lang} = this.props;
        const {organizationName,account} = this.state;
        this.props.form.validateFields((errors, values) => {
            if(!values.password){
                message.error(lang.passwordNullError);
                return;
            }
            const params = apiUtility.getParams();
            values.organizationName = organizationName;
            values.account = account;
            let data = {
                ActivateAcccount : values,
                Code : params.key,
            }
            this.setState({isLoading : true});

            this.props.activateAccountRequest(data, (error) => {
                this.setState({
                    isLoading :false,
                });
                if (error) {
                    message.error(error.message);
                    return;
                }
                this.props.clearError();
                this.context.router.push("/launchpad")
            });
        });
    }
}

ActivationAccountPage.contextTypes = {
    router: PropTypes.object.isRequired
};

ActivationAccountPage = Form.create()(ActivationAccountPage);
export default reduxUtility.connectComponent({
    component: ActivationAccountPage,
    stateProps: [
        'lang',
    ],
    actionProps: [
        'clearError',
        'activateAccountRequest',
    ]
});
