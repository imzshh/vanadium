/**
 * Created by benyue.liu on 2016/10/25.
 */
import React, { Component } from 'react';
import PropTypes from 'prop-types';
import IssueState from '../utilities/ProblemResolveIssueState';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtopUtility from '../utilities/webtopUtility';

import RaiseIssueBox from '../components/RaiseIssueBox';
import { Steps, Form, Input, Modal, message } from 'antd';
const Step = Steps.Step;
const FormItem = Form.Item;
const confirm = Modal.confirm;

import * as issueApi from '../apis/issueApi';

class InitiatingProcessPage extends Component {
    constructor(props) {
        super(props);
        this.state = {
            issueDetail: null,
            issueTitle: null,
            issues: null,
            issueId: null,
        };
    }

    render() {
        const { lang } = this.props;
        const { issueDetail, issueTitle } = this.state;
        const formItemLayout = {
            labelCol: { span: 4 },
            wrapperCol: { span: 20 },
        };
        return (
            <div className="v-scroll-container">
                <div style={{ paddingTop: '10px' }} className="v-ps-form-content">
                    <Form form={this.props.form} horizontal>
                        <FormItem required {...formItemLayout} label={lang.title}>
                            <Input value={issueTitle} placeholder={lang.title} onChange={this.handleSetIssueTitleChange.bind(this)} />
                        </FormItem>
                    </Form>
                    <Steps direction="vertical" current={0}>
                        <Step
                            title={lang.raiseIssue}
                            description={
                                <RaiseIssueBox
                                    formData={issueDetail}
                                    isEdit={true}
                                    onChange={this.handleCreateRaiseIssue.bind(this)}
                                    onSave={this.handleSaveIssueDraft.bind(this)}
                                />
                            }
                        ></Step>
                    </Steps>
                </div>
            </div>
        );
    }

    componentWillMount() {
        const { appState } = this.props;
        const isLite = webtopUtility.isLiteApp(appState);
        if (isLite) {
            this.context.router.push('/liteInfo');
        }
    }

    componentDidMount() {
        const { users, userListDataRequest } = this.props;
        this.isMountedFlag = true;
        this.getIssueTypesOrReasonsRequest();
        if (!users.count()) {
            userListDataRequest();
        }
    }

    componentWillUnmount() {
        this.isMountedFlag = false;
    }

    handleSetIssueTitleChange(e) {
        this.setState({
            issueTitle: e.target.value,
        });
    }

    getIssueTypesOrReasonsRequest() {
        const { issueTypesOrReasons, listIssueTypesOrReasonsRequest } = this.props;
        if (!issueTypesOrReasons || !issueTypesOrReasons.length) {
            listIssueTypesOrReasonsRequest(['issueTypes,issueReasons']);
        }
    }

    handleSaveIssueDraft(data) {
        const { lang } = this.props;
        confirm({
            title: lang.confirmSaveRaiseIssueForm,
            onOk: () => {
                this.handleCreateIssue(data, IssueState.Raising);
            },
            onCancel() {},
        });
    }

    handleCreateRaiseIssue(data) {
        const { lang } = this.props;
        confirm({
            title: lang.confirmSubmitRaiseIssueForm,
            onOk: () => {
                this.handleCreateIssue(data, IssueState.Distributing);
            },
            onCancel() {},
        });
    }

    handleCreateIssue(detail, state) {
        if (!detail) {
            return;
        }
        const { lang, appState } = this.props;
        const { issueTitle, issueId } = this.state;
        if (!issueTitle) {
            Modal.error({
                title: lang.issueTitleNotNull,
            });
            return;
        }

        const currentTime = new Date();
        const newDetail = Object.assign({}, detail, { raisePersonId: appState.currentUser.id });
        const issue = {
            title: issueTitle,
            priority: 2,
            state: state,
            category: 'QS',
            detail: newDetail,
        };
        if (state == IssueState.Raising) {
            // Raising
            issue.updatedAt = currentTime;
        } else if (state == IssueState.Distributing) {
            // Distributing
            issue.startedAt = currentTime;
        }
        if (issueId) {
            issue.id = issueId;
            this.editIssueRequest(issue, issueId);
        } else {
            this.createIssueRequest(issue);
        }
    }

    editIssueRequest(issue, issueId) {
        const { lang, setError } = this.props;
        issueApi
            .editIssue({ issue, issueId })
            .then(({ request, body }) => {
                if (this.isMountedFlag) {
                    message.success(lang.addSuccessfully);
                    this.context.router.push(`/PSProcess/issues/my-participated`);
                }
            })
            .catch((err) => {
                if (this.isMountedFlag) {
                    setError(err);
                }
            });
    }

    createIssueRequest(issue) {
        const { lang, setError } = this.props;
        issueApi
            .createIssue({ issue })
            .then(({ request, body }) => {
                if (this.isMountedFlag) {
                    message.success(lang.addSuccessfully);
                    this.context.router.push(`/PSProcess/issues/my-participated`);
                }
            })
            .catch((err) => {
                if (this.isMountedFlag) {
                    setError(err);
                }
            });
    }
}

InitiatingProcessPage.contextTypes = {
    router: PropTypes.object.isRequired,
};

export default reduxUtility.connectComponent({
    component: InitiatingProcessPage,
    stateProps: ['lang', 'appState', 'users', 'issueTypesOrReasons'],
    actionProps: ['setError', 'listIssueTypesOrReasonsRequest', 'userListDataRequest'],
});
