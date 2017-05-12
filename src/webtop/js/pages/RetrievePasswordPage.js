import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Link} from 'react-router';
import * as accountApi from  '../apis/accountApi';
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
        const {lang} = this.props;
        const {sendEmailSuccessful,isLoading} = this.state;
        let mainHtml = null;
        if(!sendEmailSuccessful){
            mainHtml = <FindPasswordForm lang={lang} isLoading={isLoading} onSubmit={this.__hFindPasswordFormSubmit.bind(this)}/>
        }
        else{
            mainHtml = <div><label style={{fontSize: "20px"}}>{lang.sendEmailSuccessfulL}</label></div>
        }

        return (
            <div className="v-signin-page">
                <div className="v-signin-form-container">
                    {mainHtml}
                    <div className="v-form-actions">
                        <Link to="/signin">{lang.backSignin}</Link>
                    </div>
                </div>
            </div>
        )
    }

    componentDidMount() {
    }

    componentWillReceiveProps(nextProps) {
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
        'lang',
    ],
    actionProps: [
        'clearError',
    ]
});
