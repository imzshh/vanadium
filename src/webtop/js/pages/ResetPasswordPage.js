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

const FormItem = Form.Item;

class ResetPasswordPage extends Component {

        constructor(props) {
            super(props);
            this.state = {
                isLoading:false,
            };
    }


    render() {
        const {lang} = this.props;
        const {isLoading} = this.state;
        let mainHtml = null;
        const {getFieldDecorator} = this.props.form;
        return (
            <div className="v-signin-page">
                <div className="v-signin-form-container">
                    <Form ref="form" method="POST">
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
                        <FormItem label={lang.passwordConfirm}>
                            {
                                getFieldDecorator("passwordConfirm", {
                                    rules: [
                                        {required: true,message:lang.passwordNullError},
                                    ],
                                })(
                                    <Input type="password"/>
                                )
                            }
                        </FormItem>
                        <Row>
                            <Button type="primary" htmlType="submit" loading={isLoading} onClick={this.resetPasswordClick.bind(this)}>{lang.confirmModify}</Button>
                        </Row>
                    </Form>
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

    resetPasswordClick() {
        const {lang} = this.props;
        const {isLoading} = this.state;
        const params = apiUtility.getParams();
        const form = this.props.form;
        if(!params.userId || !params.key){
            message.error(lang.argumentsError);
            return;
        }
        var password = form.getFieldValue("password");
        var passwordConfirm = form.getFieldValue("passwordConfirm");
        if(!password || !passwordConfirm){
            message.error(lang.passwordNullError);
            return;
        }
        if(password != passwordConfirm){
            message.error(lang.passwordInputError);
            return;
        }
        this.setState({isLoading : true});
        let values = {
            key:params.key,
            userId:params.userId,
            password:password,
        };
       accountApi.resetPassword(values).then(({response, body}) => {
           if(this.isMountedFlag){
                this.setState({
                    isLoading :false,
                });
                message.success(lang.passwordSuccessfulModify,5);
                this.context.router.push("/signin");
           }
        }).catch(err => {
            if(this.isMountedFlag){
                this.setState({isLoading : false});
                message.error(err.message);
            }
        });
    }
}

ResetPasswordPage.contextTypes = {
    router: PropTypes.object.isRequired
};

ResetPasswordPage = Form.create()(ResetPasswordPage);
export default reduxUtility.connectComponent({
    component: ResetPasswordPage,
    stateProps: [
        'lang',
    ],
    actionProps: [
        'clearError',
    ]
});
