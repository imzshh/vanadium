/**
 * Created by benyue.liu on 2016/9/28.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import { Form, Button, Input, Row, message } from 'antd';
const FormItem = Form.Item;
class PersonalBasicInfoPage extends Component {
    constructor(props) {
        super(props);
        this.state = {
            userProfile: {
                name: '',
                email: '',
                mobile: '',
            },
        };
    }

    render() {
        const { lang } = this.props;
        const { userProfile } = this.state;
        const formItemLayout = {
            labelCol: { span: 5 },
            wrapperCol: { span: 18 },
        };
        const formItemLayoutNotLabel = {
            wrapperCol: { span: 18, offset: 5 },
        };
        return (
            <div className="v-only-form">
                <Form horizontal>
                    <FormItem {...formItemLayout} label={lang.fullName}>
                        <Input type="text" value={userProfile ? userProfile.name : ''} onChange={this.handleNameChange.bind(this)} />
                    </FormItem>
                    <FormItem {...formItemLayout} label={lang.email}>
                        <Input type="text" value={userProfile ? userProfile.email : ''} onChange={this.handleEmailChange.bind(this)} />
                    </FormItem>
                    <FormItem {...formItemLayout} label={lang.phoneNum}>
                        <Input type="text" value={userProfile ? userProfile.mobile : ''} onChange={this.handleMobileChange.bind(this)} />
                    </FormItem>
                    <FormItem {...formItemLayoutNotLabel}>
                        <Button type="primary" onClick={this.handleSureEditCurrentUserBasicInfo.bind(this)}>
                            {lang.menuItemEdit}
                        </Button>
                    </FormItem>
                </Form>
            </div>
        );
    }

    componentDidMount() {
        this.isMountedFlag = true;
        const { appState } = this.props;
        if (appState && appState.currentUser) {
            this.reSetUser(appState.currentUser);
        }
    }

    componentDidUpdate(nextProps) {
        const { appState } = this.props;
        if (nextProps.appState != appState) {
            if (appState && appState.currentUser) {
                this.reSetUser(appState.currentUser);
            }
        }
    }

    componentWillUnmount() {
        this.isMountedFlag = false;
    }

    handleNameChange(e) {
        const user = { name: e.target.value };
        this.reSetUser(user);
    }

    handleEmailChange(e) {
        const user = { email: e.target.value };
        this.reSetUser(user);
    }

    handleMobileChange(e) {
        const user = { mobile: e.target.value };
        this.reSetUser(user);
    }

    reSetUser(user) {
        if (!user) {
            return;
        }
        const { userProfile } = this.state;
        if (userProfile) {
            user = Object.assign({}, userProfile, user);
        }
        this.setState({
            userProfile: user,
        });
    }

    handleSureEditCurrentUserBasicInfo() {
        const { lang, updateCurrentUser, setError } = this.props;
        const { userProfile } = this.state;
        if (!userProfile || !userProfile.name) {
            message.error(lang.noSettingUserName);
            return;
        }
        const options = {
            id: userProfile.id,
            name: userProfile.name,
            email: userProfile.email,
            mobile: userProfile.mobile,
        };
        updateCurrentUser(
            { userProfile: options },
            () => {
                if (this.isMountedFlag) {
                    message.success(lang.editSuccessfully);
                }
            },
            (error) => {
                if (this.isMountedFlag) {
                    setError(error);
                }
            },
        );
    }
}

export default reduxUtility.connectComponent({
    component: PersonalBasicInfoPage,
    stateProps: ['appState', 'lang'],
    actionProps: ['setError', 'updateCurrentUser'],
});
