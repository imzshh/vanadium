import React, {Component,PropTypes} from 'react';
// import PropTypes from 'prop-types';
import * as reduxUtility from '../utilities/reduxUtility';
import * as systemApi from  '../apis/systemApi';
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

class SystemInitializeForm extends Component {

    render() {
        const {lang,isLoading} = this.props;
        const {getFieldDecorator} = this.props.form;

        return (
            <Form ref="form" method="POST" onSubmit={this.__hFormSubmit.bind(this)}>
                <FormItem label={lang.organizationName}>
                    {
                        getFieldDecorator("organizationName", {
                            rules: [
                                {required: true},
                            ],
                        })(
                            <Input type="text"/>
                        )
                    }
                </FormItem>
                <FormItem label={lang.administratorAccount}>
                    {
                        getFieldDecorator("administratorAccount", {
                            initialValue: "admin",
                            rules: [
                                {required: true},
                            ],
                        })(
                            <Input type="text" readOnly disabled />
                        )
                    }
                </FormItem>
                <FormItem label={lang.administratorPassword}>
                    {
                        getFieldDecorator("administratorPassword", {
                            rules: [
                                {required: true},
                            ],
                        })(
                            <Input type="password"/>
                        )
                    }
                </FormItem>
                <FormItem label={lang.repositoryStoragePath}>
                    {
                        getFieldDecorator("localStorageDevicePath", {
                            initialValue: "C:\\idas_docs",
                            rules: [
                                {required: true},
                            ],
                        })(
                            <Input type="text"/>
                        )
                    }
                </FormItem>
                <Row>
                    <Button type="primary" htmlType="submit" loading={isLoading}>{lang.ok}</Button>
                </Row>
            </Form>
        )
    }

    __hFormSubmit(event) {
        const {lang} = this.props;
        event.preventDefault();

        this.props.form.validateFields((errors, values) => {
            this.props.onSubmit(values);
        });
    }
}

SystemInitializeForm = createForm()(SystemInitializeForm);

class SystemInitializePage extends Component {

        constructor(props) {
            super(props);
            this.state = {
                sendEmailSuccessful:false,
                isLoading:false,
            };
    }


    render() {
        const {lang} = this.props;
        const {isLoading} = this.state;

        return (
            <div className="v-signin-page">
                <div className="v-signin-form-container">
                    <div className="v-form-title">{lang.systemInitialize}</div>
                    <SystemInitializeForm lang={lang} isLoading={isLoading} onSubmit={this.__hFormSubmit.bind(this)}/>
                </div>
            </div>
        )
    }

    componentDidMount() {
    }

    componentWillReceiveProps(nextProps) {
    }

    __hFormSubmit(values) {
        this.setState({isLoading : true});
        systemApi.initializeSystem(values).then(({response, body}) => {
            this.setState({
                isLoading :false,
            });
        }).catch(err => {
            this.setState({isLoading : false});
            message.error(err.message);
        });
    }
}

SystemInitializePage.contextTypes = {
    router: PropTypes.object.isRequired
};

export default reduxUtility.connectComponent({
    component: SystemInitializePage,
    stateProps: [
        'lang',
    ],
    actionProps: [
        'clearError',
    ]
});
