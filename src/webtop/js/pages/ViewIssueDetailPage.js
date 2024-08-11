/**
 * Created by benyue.liu on 2016/10/28.
 */
import React, { Component } from 'react';
import PropTypes from 'prop-types';
import DateTime from '../utilities/DateTime';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtopUtility from '../utilities/webtopUtility';
import { Steps, Button, Form, Input, Modal, Spin, Icon, message } from 'antd';
const Step = Steps.Step;
const FormItem = Form.Item;
const confirm = Modal.confirm;

import RaiseIssueBox from '../components/RaiseIssueBox';
import AnalyzeIssueBox from '../components/AnalyzeIssueBox';
import VerifyIssueBox from '../components/VerifyIssueBox';
import SolveIssueBox from '../components/SolveIssueBox';
import DistributeIssueBox from '../components/DistributeIssueBox';
import IssueDescriptionBox from '../components/IssueDescriptionBox';
import IssueDescriptionFormModal from '../components/IssueDescriptionFormModal';
import LoadingControl from 'LoadingControl';
import * as issueApi from '../apis/issueApi';
import IssueState from '../utilities/ProblemResolveIssueState';

class ViewIssueDetailPage extends Component {
    constructor(props) {
        super(props);
        this.state = {
            issueDetail: null,
            issueTitle: '',
            startedAt: null,
            updatedAt: null,
            finishedAt: null,
            isShowRaiseIssueFormFlag: true,
            isShowAnalyzeIssueFormFlag: true,
            isShowSolveIssueFormFlag: true,
            isShowVerifyIssueFormFlag: true,
            isShowDistributeIssueFormFlag: true,
            reasonSetModalVisible: false,
            issueState: 1,
            isLoadingFlag: false,
            returnToState: null,
        };
    }

    render() {
        const { lang } = this.props;
        const {
            issueDetail,
            issueState,
            issueTitle,
            isShowRaiseIssueFormFlag,
            reasonSetModalVisible,
            isLoadingFlag,
            isShowAnalyzeIssueFormFlag,
            isShowSolveIssueFormFlag,
            isShowVerifyIssueFormFlag,
            isShowDistributeIssueFormFlag,
        } = this.state;
        if (isLoadingFlag) {
            return <LoadingControl isLoading={isLoadingFlag} />;
        }
        const formItemLayout = {
            labelCol: { span: 4 },
            wrapperCol: { span: 20 },
        };
        const formItemLayoutNotLabel = {
            wrapperCol: { span: 20, offset: 4 },
        };
        const spanStyle = {
            cursor: 'pointer',
        };
        const iconStyle = {
            marginLeft: '8px',
            fontSize: '10px',
        };
        const issueStateStepMap = {
            [IssueState.Raising]: 0,
            [IssueState.Distributing]: 1,
            [IssueState.Analyzing]: 2,
            [IssueState.Solving]: 3,
            [IssueState.Verifying]: 4,
            [IssueState.Resolved]: 5,
            [IssueState.Archived]: 5,
            [IssueState.Canceled]: 5,
        };

        let currentStep = issueStateStepMap[issueState] || 0;

        const { readOnly, cancelPermission } = this.isMyIssueProcess(issueState, issueDetail);
        let rejectReason = null,
            rejectTime = null;
        if (issueDetail) {
            if (issueDetail.raiseRejectReason) {
                rejectReason = issueDetail.raiseRejectReason;
                rejectTime = issueDetail.raiseRejectTime;
            }
            if (issueDetail.analyzeRejectReason) {
                rejectReason = issueDetail.analyzeRejectReason;
                rejectTime = issueDetail.analyzeRejectTime;
            }
            if (issueDetail.solveRejectReason) {
                rejectReason = issueDetail.solveRejectReason;
                rejectTime = issueDetail.solveRejectTime;
            }
        }
        return (
            <div className="v-scroll-container">
                <div style={{ paddingTop: '10px' }} className="v-ps-form-content">
                    <Form horizontal>
                        <FormItem required {...formItemLayout} label={lang.title}>
                            {currentStep == 0 ? <Input value={issueTitle} onChange={this.handleSetIssueTitleChange.bind(this)} /> : issueTitle}
                        </FormItem>
                        {rejectTime ? (
                            <FormItem {...formItemLayout} label={lang.returnTime}>
                                {rejectTime}
                            </FormItem>
                        ) : (
                            ''
                        )}
                        {rejectReason && rejectReason.sections && rejectReason.sections.length ? (
                            <FormItem {...formItemLayout} label={lang.returnReason} style={{ lineHeight: 0 }}>
                                <IssueDescriptionBox isEdit={false} style={{ backgroundColor: '#FFFFE7' }} data={rejectReason} />
                            </FormItem>
                        ) : (
                            ''
                        )}
                    </Form>
                    <Steps direction="vertical" current={currentStep}>
                        {currentStep >= 0 ? (
                            <Step
                                title={
                                    <span style={spanStyle} onClick={this.handleShowOrHideRaiseIssueFormClick.bind(this)}>
                                        {lang.raiseIssue}
                                        <Icon type={isShowRaiseIssueFormFlag ? 'caret-down' : 'caret-right'} style={iconStyle} />
                                    </span>
                                }
                                description={
                                    isShowRaiseIssueFormFlag ? (
                                        <RaiseIssueBox
                                            formData={issueDetail}
                                            isEdit={!readOnly && !(currentStep > 0)}
                                            onChange={this.handleCreateRaiseIssue.bind(this)}
                                            onSave={this.handleSaveRaiseIssueDraft.bind(this)}
                                        />
                                    ) : (
                                        ''
                                    )
                                }
                            ></Step>
                        ) : (
                            []
                        )}
                        {currentStep >= 1 ? (
                            <Step
                                title={
                                    <span style={spanStyle} onClick={this.handleShowOrHideDistributeIssueFormClick.bind(this)}>
                                        {lang.distributeIssue}
                                        <Icon type={isShowDistributeIssueFormFlag ? 'caret-down' : 'caret-right'} style={iconStyle} />
                                    </span>
                                }
                                description={
                                    isShowDistributeIssueFormFlag ? (
                                        <DistributeIssueBox
                                            formData={issueDetail}
                                            isEdit={!readOnly && !(currentStep > 1)}
                                            onChange={this.handleCreateDistributeIssue.bind(this)}
                                            onReturn={this.handleReturnDistributeIssue.bind(this)}
                                            onSave={this.handleSaveDistributeIssueDraft.bind(this)}
                                        />
                                    ) : (
                                        ''
                                    )
                                }
                            ></Step>
                        ) : (
                            []
                        )}
                        {currentStep >= 2 ? (
                            <Step
                                title={
                                    <span style={spanStyle} onClick={this.handleShowOrHideAnalyzeIssueFormClick.bind(this)}>
                                        {lang.analyzeIssue}
                                        <Icon type={isShowAnalyzeIssueFormFlag ? 'caret-down' : 'caret-right'} style={iconStyle} />
                                    </span>
                                }
                                description={
                                    isShowAnalyzeIssueFormFlag ? (
                                        <AnalyzeIssueBox
                                            formData={issueDetail}
                                            isEdit={!readOnly && !(currentStep > 2)}
                                            onChange={this.handleCreateAnalyzeIssue.bind(this)}
                                            onReturn={this.handleReturnAnalyzeIssue.bind(this)}
                                            onSave={this.handleSaveAnalyzeIssueDraft.bind(this)}
                                        />
                                    ) : (
                                        ''
                                    )
                                }
                            ></Step>
                        ) : (
                            []
                        )}
                        {currentStep >= 3 ? (
                            <Step
                                title={
                                    <span style={spanStyle} onClick={this.handleShowOrHideSolveIssueFormClick.bind(this)}>
                                        {lang.solveIssue}
                                        <Icon type={isShowSolveIssueFormFlag ? 'caret-down' : 'caret-right'} style={iconStyle} />
                                    </span>
                                }
                                description={
                                    isShowSolveIssueFormFlag ? (
                                        <SolveIssueBox
                                            formData={issueDetail}
                                            isEdit={!readOnly && !(currentStep > 3)}
                                            onChange={this.handleCreateSolveIssue.bind(this)}
                                            onReturn={this.handleReturnSolveIssue.bind(this)}
                                            onSave={this.handleSaveSolveIssueDraft.bind(this)}
                                        />
                                    ) : (
                                        ''
                                    )
                                }
                            ></Step>
                        ) : (
                            []
                        )}
                        {currentStep >= 4 ? (
                            <Step
                                title={
                                    <span style={spanStyle} onClick={this.handleShowOrHideVerifyIssueFormClick.bind(this)}>
                                        {lang.verifyIssue}
                                        <Icon type={isShowVerifyIssueFormFlag ? 'caret-down' : 'caret-right'} style={iconStyle} />
                                    </span>
                                }
                                description={
                                    isShowVerifyIssueFormFlag ? (
                                        <VerifyIssueBox
                                            formData={issueDetail}
                                            isEdit={!readOnly && !(currentStep > 4)}
                                            onChange={this.handleCreateVerifyIssue.bind(this)}
                                            onReturn={this.handleReturnVerifyIssue.bind(this)}
                                            onSave={this.handleSaveVerifyIssueDraft.bind(this)}
                                        />
                                    ) : (
                                        ''
                                    )
                                }
                            ></Step>
                        ) : (
                            []
                        )}
                    </Steps>
                    {cancelPermission ? (
                        <Form horizontal>
                            <FormItem {...formItemLayoutNotLabel}>
                                <Button className="v-cancel-process-btn" onClick={this.handleCancelCurrentIssueProcess.bind(this)}>
                                    {lang.cancelProcess}
                                </Button>
                            </FormItem>
                        </Form>
                    ) : (
                        ''
                    )}
                    <IssueDescriptionFormModal
                        visible={reasonSetModalVisible}
                        onChange={this.handleIssueRejectReasonSet.bind(this)}
                        onShowModal={this.handleShowOrHideReasonSetModal.bind(this)}
                    />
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
        this.getIssueProcessDetailByIssueId();
        if (!users.count()) {
            userListDataRequest();
        }
    }

    componentWillUnmount() {
        this.isMountedFlag = false;
    }

    isMyIssueProcess(state, detail) {
        const { appState } = this.props;
        let readOnly = true,
            cancelPermission = false;
        if (!detail) {
            return readOnly;
        }

        const currentUserId = appState.currentUser.id;
        if (currentUserId == detail.distributePersonId) {
            cancelPermission = true;
        }
        if (state == IssueState.Raising && currentUserId == detail.raisePersonId) {
            readOnly = false;
        } else if (state == IssueState.Distributing && currentUserId == detail.distributePersonId) {
            readOnly = false;
        } else if (state == IssueState.Analyzing && currentUserId == detail.analyzePersonId) {
            readOnly = false;
        } else if (state == IssueState.Solving && currentUserId == detail.solvePersonId) {
            readOnly = false;
        } else if (state == IssueState.Verifying && currentUserId == detail.verifyPersonId) {
            readOnly = false;
        }
        return { readOnly, cancelPermission };
    }

    handleIssueRejectReasonSet(reasonSet) {
        const { issueDetail, returnToState } = this.state;
        if (returnToState) {
            let newData = null;
            const currentTime = DateTime.format(new Date()).toString('yyyy-MM-dd HH:mm:ss');
            if (returnToState == IssueState.Solving) {
                newData = {
                    verifyDescription: null,
                    verifyResult: null,
                    solveRejectReason: reasonSet,
                    solveRejectTime: currentTime,
                };
            } else if (returnToState == IssueState.Analyzing) {
                newData = {
                    verifyPersonId: '',
                    solveTasks: [],
                    analyzeRejectReason: reasonSet,
                    analyzeRejectTime: currentTime,
                };
            } else if (returnToState == IssueState.Raising) {
                newData = {
                    analyzeDescription: null,
                    dueTime: undefined,
                    priority: 2,
                    solvePersonId: '',
                    analyzePersonId: '',
                    raiseRejectReason: reasonSet,
                    raiseRejectTime: currentTime,
                    issueReasons: [],
                };
            }

            if (issueDetail) {
                newData = Object.assign({}, issueDetail, newData);
            }
            if (newData) {
                this.handleEditIssue(newData, returnToState, 'reject');
            }
        }
    }

    handleShowOrHideReasonSetModal(visible) {
        this.setState({
            reasonSetModalVisible: visible,
        });
    }

    handleShowOrHideRaiseIssueFormClick() {
        const { isShowRaiseIssueFormFlag } = this.state;
        this.setState({
            isShowRaiseIssueFormFlag: !isShowRaiseIssueFormFlag,
        });
    }

    handleShowOrHideAnalyzeIssueFormClick() {
        const { isShowAnalyzeIssueFormFlag } = this.state;
        this.setState({
            isShowAnalyzeIssueFormFlag: !isShowAnalyzeIssueFormFlag,
        });
    }

    handleShowOrHideDistributeIssueFormClick() {
        const { isShowDistributeIssueFormFlag } = this.state;
        this.setState({
            isShowDistributeIssueFormFlag: !isShowDistributeIssueFormFlag,
        });
    }

    handleShowOrHideSolveIssueFormClick() {
        const { isShowSolveIssueFormFlag } = this.state;
        this.setState({
            isShowSolveIssueFormFlag: !isShowSolveIssueFormFlag,
        });
    }

    handleShowOrHideVerifyIssueFormClick() {
        const { isShowVerifyIssueFormFlag } = this.state;
        this.setState({
            isShowVerifyIssueFormFlag: !isShowVerifyIssueFormFlag,
        });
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

    handleCreateRaiseIssue(data) {
        this.handleEditIssue(data, IssueState.Distributing, 'submit');
    }

    handleSaveRaiseIssueDraft(data) {
        this.handleEditIssue(data, IssueState.Raising, 'save');
    }

    handleCreateDistributeIssue(data) {
        this.handleEditIssue(data, IssueState.Analyzing, 'submit');
    }

    handleSaveDistributeIssueDraft(data) {
        this.handleEditIssue(data, IssueState.Distributing, 'save');
    }

    handleReturnDistributeIssue() {
        this.setState({
            returnToState: IssueState.Raising,
            reasonSetModalVisible: true,
        });
    }

    handleCreateAnalyzeIssue(data) {
        // 提交分析表单，问题变为待解决状态
        this.handleEditIssue(data, IssueState.Solving, 'submit');
    }

    handleSaveAnalyzeIssueDraft(data) {
        this.handleEditIssue(data, IssueState.Analyzing, 'save');
    }

    handleReturnAnalyzeIssue() {
        this.setState({
            returnToState: IssueState.Distributing,
            reasonSetModalVisible: true,
        });
    }

    handleCreateSolveIssue(data) {
        this.handleEditIssue(data, IssueState.Verifying, 'submit');
    }

    handleSaveSolveIssueDraft(data) {
        this.handleEditIssue(data, IssueState.Solving, 'save');
    }

    handleReturnSolveIssue() {
        this.setState({
            returnToState: IssueState.Analyzing,
            reasonSetModalVisible: true,
        });
    }

    handleCreateVerifyIssue(data) {
        const { lang } = this.props;
        if (data && data.verifyResult == lang.valid) {
            this.handleEditIssue(data, IssueState.Archived, 'submit');
        } else {
            this.handleEditIssue(data, IssueState.Solving, 'submit');
        }
    }

    handleSaveVerifyIssueDraft(data) {
        this.handleEditIssue(data, IssueState.Verifying, 'save');
    }

    handleReturnVerifyIssue() {
        this.setState({
            returnToState: IssueState.Solving,
            reasonSetModalVisible: true,
        });
    }

    handleEditIssue(detail, state, submitType) {
        if (!detail) {
            return;
        }
        const { lang } = this.props;
        const { issueId } = this.props.params;
        const { issueTitle, issueState } = this.state;
        if (!issueTitle) {
            Modal.error({
                title: lang.issueTitleNotNull,
            });
            return;
        }
        if (!issueId) {
            Modal.error({
                title: lang.issueProcessNotExist,
            });
            return;
        }
        const isReturn = state < issueState;
        if (isReturn) {
            this.submitFormRequest(detail, state);
        } else {
            let confirmTitle = lang.confirmSubmitForm;
            if (state >= issueState) {
                switch (state) {
                    case IssueState.Raising:
                        confirmTitle = lang.confirmSubmitRaiseIssueForm;
                        break;
                    case IssueState.Distributing:
                        confirmTitle = lang.confirmSubmitDistributeIssueForm;
                        break;
                    case IssueState.Analyzing:
                        confirmTitle = lang.confirmSubmitAnalyzeIssueForm;
                        break;
                    case IssueState.Solving:
                        confirmTitle = lang.confirmSubmitSolveIssueForm;
                        break;
                    case IssueState.Verifying:
                        confirmTitle = lang.confirmSubmitVerifyIssueForm;
                        break;
                }
            }

            if (submitType == 'submit') {
                confirm({
                    title: confirmTitle,
                    onOk: () => {
                        this.submitFormRequest(detail, state, submitType);
                    },
                    onCancel() {},
                });
            } else {
                this.submitFormRequest(detail, state);
            }
        }
    }

    submitFormRequest(detail, state, submitType) {
        const { lang } = this.props;
        const { issueId } = this.props.params;
        const { issueTitle, issueState, startedAt, updatedAt, finishedAt } = this.state;
        const { priority, dueTime } = detail || {};
        const currentTime = DateTime.format(new Date()).toString('yyyy-MM-dd HH:mm:ss');
        const isReturn = submitType == 'reject';
        const isSave = submitType == 'save';
        const isSubmit = submitType == 'submit';
        const issue = {
            id: issueId,
            title: issueTitle,
            priority: priority || 2,
            dueTime: dueTime,
            state: state,
            category: 'QS',
            detail: detail,
        };

        if (state == IssueState.Raising) {
            if (isSubmit) {
                issue.startedAt = currentTime;
            } else {
                issue.startedAt = startedAt;
            }
        } else if (state == IssueState.Archived) {
            issue.finishedAt = currentTime;
        } else {
            issue.updatedAt = currentTime;
        }
        issueApi
            .editIssue({ issue, issueId })
            .then(({ request, body }) => {
                if (this.isMountedFlag) {
                    let promptMes = lang.editSuccessfully;
                    if (isSave) {
                        promptMes = lang.saveSuccess;
                        this.setState({
                            issueState: state,
                            startedAt: issue.startedAt,
                            updatedAt,
                            finishedAt,
                            issueDetail: body.issue.detail,
                        });
                    } else {
                        if (isReturn) {
                            promptMes = lang.returnSuccessfully;
                        }
                        this.context.router.push(`/PSProcess/issues/my-participated`);
                    }
                    message.success(promptMes);
                }
            })
            .catch((err) => {
                if (this.isMountedFlag) {
                    this.props.setError(err);
                }
            });
    }

    getIssueProcessDetailByIssueId() {
        const { issueId } = this.props.params;
        this.setState(
            {
                isLoadingFlag: true,
            },
            () => {
                issueApi
                    .viewIssue(issueId)
                    .then(({ request, body }) => {
                        if (this.isMountedFlag) {
                            const issue = body.issue;
                            this.setState({
                                issueTitle: issue.title,
                                issueState: issue.state,
                                startedAt: issue.startedAt,
                                updatedAt: issue.updatedAt,
                                finishedAt: issue.finishedAt,
                                issueDetail: issue.detail,
                                isLoadingFlag: false,
                            });
                        }
                    })
                    .catch((err) => {
                        if (this.isMountedFlag) {
                            this.setState({
                                isLoadingFlag: false,
                            });
                            this.props.setError(err);
                        }
                    });
            },
        );
    }

    handleCancelCurrentIssueProcess() {
        const { lang } = this.props;
        const { issueId } = this.props.params;
        if (!issueId) {
            return;
        }
        const { issueTitle } = this.state;
        let title = issueTitle;
        if (issueTitle && issueTitle.length > 10) {
            title = issueTitle.substring(0, 10) + '...';
        }
        confirm({
            title: lang.sureCancelIssue(title),
            onOk: () => {
                issueApi
                    .deleteIssue(issueId)
                    .then(({ request, body }) => {
                        if (this.isMountedFlag) {
                            message.success(lang.cancelSuccessfully);
                        }
                    })
                    .catch((err) => {
                        if (this.isMountedFlag) {
                            this.props.setError(err);
                        }
                    });
            },
            onCancel() {},
        });
    }
}

ViewIssueDetailPage.contextTypes = {
    router: PropTypes.object.isRequired,
};

export default reduxUtility.connectComponent({
    component: ViewIssueDetailPage,
    stateProps: ['lang', 'appState', 'users', 'issueTypesOrReasons'],
    actionProps: ['setError', 'listIssueTypesOrReasonsRequest', 'userListDataRequest'],
});
