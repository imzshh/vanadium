/**
 * Created by benyue.liu on 2016/10/28.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtopUtility from '../utilities/webtopUtility';
import {Steps,Button,Form,Input,Modal,DatePicker,Select,Spin,Icon,message} from 'antd';
const Step = Steps.Step;
const FormItem = Form.Item;
const Option = Select.Option;
const confirm = Modal.confirm;

import RaiseIssueBox from '../components/RaiseIssueBox';
import AnalyzeIssueBox from '../components/AnalyzeIssueBox';
import VerifyIssueBox from '../components/VerifyIssueBox';
import SolveIssueBox from '../components/SolveIssueBox';
import DistributeIssueBox from '../components/DistributeIssueBox';
import IssueDescriptionBox from '../components/IssueDescriptionBox';
import IssueDescriptionFormModal from '../components/IssueDescriptionFormModal';
import * as issueApi from '../apis/issueApi';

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
            returnToState: null
        };
    }

    render() {
        const {lang} = this.props;
        const {
            issueDetail, issueState, issueTitle, isShowRaiseIssueFormFlag, reasonSetModalVisible,isLoadingFlag,
            isShowAnalyzeIssueFormFlag, isShowSolveIssueFormFlag, isShowVerifyIssueFormFlag,isShowDistributeIssueFormFlag
        } = this.state;
        if(isLoadingFlag){
            return <div className="v-init-loading">
                {lang.pleaseWaitLoadingData} <Spin />
            </div>
        }
        const formItemLayout = {
            labelCol: {span: 4},
            wrapperCol: {span: 20}
        };
        const formItemLayoutNotLabel = {
            wrapperCol: {span: 20,offset:4}
        };
        const spanStyle = {
            cursor: 'pointer'
        };
        const iconStyle = {
            marginLeft: '8px',
            fontSize: '10px'
        };
        let current = 0;
        switch (issueState) {
            case 1:
                current = 0;
                break;
            case 2:
                current = 0;
                break;
            case 4:
                current = 1;
                break;
            case 8:
                current = 1;
                break;
            case 16:
                current = 2;
                break;
            case 32:
                current = 2;
                break;
            case 64:
                current = 3;
                break;
            case 128:
                current = 3;
                break;
            case 256:
                current = 4;
                break;
            case 512:
                current = 4;
                break;
            case 1024:
                current = 5;
                break;
            default:
                current = 0;
                break;
        }

        const {readOnly,cancelPermission} = this.isMyIssueProcess(issueState, issueDetail);
        let rejectReason = null, rejectTime = null;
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
            <div style={{paddingTop: '10px'}} className="v-ps-form-content">
                <Form horizontal>
                    <FormItem required {...formItemLayout} label={lang.title}>
                        {
                            current == 0 ?
                                <Input value={issueTitle} onChange={this.handleSetIssueTitleChange.bind(this)}/> :
                                issueTitle
                        }
                    </FormItem>
                    {
                        rejectTime ?
                            <FormItem {...formItemLayout} label={lang.returnTime}>
                                {rejectTime}
                            </FormItem> : ''
                    }
                    {
                        rejectReason && rejectReason.sections && rejectReason.sections.length ?
                            <FormItem {...formItemLayout} label={lang.returnReason} style={{lineHeight: 0}}>
                                <IssueDescriptionBox isEdit={false} style={{backgroundColor: '#FFFFE7'}}
                                                     data={rejectReason}/>
                            </FormItem> : ''
                    }
                </Form>
                <Steps direction="vertical" current={current}>
                    {
                        current >= 0 ?
                            <Step title={<span style={spanStyle}
                                               onClick={this.handleShowOrHideRaiseIssueFormClick.bind(this)}>
                                                {lang.raiseIssue}<Icon
                                type={isShowRaiseIssueFormFlag ? "caret-down" : "caret-right"}
                                style={iconStyle}/></span>}
                                  description={isShowRaiseIssueFormFlag ?
                                      <RaiseIssueBox formData={issueDetail} isEdit={!readOnly && !(current > 0)}
                                                     onChange={this.handleCreateRaiseIssue.bind(this)}
                                                     onSave={this.handleSaveRaiseIssueDraft.bind(this)}/> : ''}>
                            </Step> : []
                    }
                    {
                        current >= 1 ?
                            <Step title={<span style={spanStyle}
                                               onClick={this.handleShowOrHideDistributeIssueFormClick.bind(this)}>
                                                {lang.distributeIssue}<Icon
                                type={isShowDistributeIssueFormFlag ? "caret-down" : "caret-right"}
                                style={iconStyle}/></span>}
                                  description={isShowDistributeIssueFormFlag ?
                                      <DistributeIssueBox formData={issueDetail} isEdit={!readOnly && !(current > 1)}
                                                       onChange={this.handleCreateDistributeIssue.bind(this)}
                                                       onReturn={this.handleReturnDistributeIssue.bind(this)}
                                                       onSave={this.handleSaveDistributeIssueDraft.bind(this)}/> : ''}>
                            </Step> : []
                    }
                    {
                        current >= 2 ?
                            <Step title={<span style={spanStyle}
                                               onClick={this.handleShowOrHideAnalyzeIssueFormClick.bind(this)}>
                                                {lang.analyzeIssue}<Icon
                                type={isShowAnalyzeIssueFormFlag ? "caret-down" : "caret-right"}
                                style={iconStyle}/></span>}
                                  description={isShowAnalyzeIssueFormFlag ?
                                      <AnalyzeIssueBox formData={issueDetail} isEdit={!readOnly && !(current > 2)}
                                                       onChange={this.handleCreateAnalyzeIssue.bind(this)}
                                                       onReturn={this.handleReturnAnalyzeIssue.bind(this)}
                                                       onSave={this.handleSaveAnalyzeIssueDraft.bind(this)}/> : ''}>
                            </Step> : []
                    }
                    {
                        current >= 3 ?
                            <Step title={<span style={spanStyle}
                                               onClick={this.handleShowOrHideSolveIssueFormClick.bind(this)}>
                                                {lang.solveIssue}<Icon
                                type={isShowSolveIssueFormFlag ? "caret-down" : "caret-right"}
                                style={iconStyle}/></span>}
                                  description={isShowSolveIssueFormFlag ?
                                      <SolveIssueBox formData={issueDetail} isEdit={!readOnly && !(current > 3)}
                                                     onChange={this.handleCreateSolveIssue.bind(this)}
                                                     onReturn={this.handleReturnSolveIssue.bind(this)}
                                                     onSave={this.handleSaveSolveIssueDraft.bind(this)}/> : ''}>
                            </Step> : []
                    }
                    {
                        current >= 4 ?
                            <Step title={<span style={spanStyle}
                                               onClick={this.handleShowOrHideVerifyIssueFormClick.bind(this)}>
                                                {lang.verifyIssue}<Icon
                                type={isShowVerifyIssueFormFlag ? "caret-down" : "caret-right"}
                                style={iconStyle}/></span>}
                                  description={isShowVerifyIssueFormFlag ?
                                      <VerifyIssueBox formData={issueDetail} isEdit={!readOnly && !(current > 4)}
                                                      onChange={this.handleCreateVerifyIssue.bind(this)}
                                                      onReturn={this.handleReturnVerifyIssue.bind(this)}
                                                      onSave={this.handleSaveVerifyIssueDraft.bind(this)}/> : ''}>
                            </Step> : []
                    }
                </Steps>
                {
                    cancelPermission ?
                        <Form horizontal>
                            <FormItem {...formItemLayoutNotLabel}>
                                <Button className="v-cancel-process-btn" onClick={this.handleCancelCurrentIssueProcess.bind(this)}>{lang.cancelProcess}</Button>
                            </FormItem>
                        </Form> : ''
                }
                <IssueDescriptionFormModal visible={reasonSetModalVisible}
                                           onChange={this.handleIssueRejectReasonSet.bind(this)}
                                           onShowModal={this.handleShowOrHideReasonSetModal.bind(this)}/>
            </div>
        )
    }

    componentWillMount(){
        const {appState} = this.props;
        const isLite = webtopUtility.isLiteApp(appState);
        if(isLite){
            this.context.router.push('/liteInfo');
        }
    }

    componentDidMount() {
        const {users, userListDataRequest} = this.props;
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
        const {appState} = this.props;
        let readOnly = true,cancelPermission = false;
        if (!detail) {
            return readOnly;
        }
        if (appState && appState.appLoaded && appState.currentUser) {
            const accountId = appState.currentUser.id;
            if(accountId == detail.distributePersonId){
                cancelPermission = true;
            }
            if ((state == 1 || state == 2) && accountId == detail.raisePersonId) {
                readOnly = false;
            } else if ((state == 4 || state == 8) && accountId == detail.distributePersonId) {
                readOnly = false;
            }else if ((state == 16 || state == 32) && accountId == detail.analyzePersonId) {
                readOnly = false;
            } else if ((state == 64 || state == 128) && accountId == detail.solvePersonId) {
                readOnly = false;
            } else if ((state == 256 || state == 512) && accountId == detail.verifyPersonId) {
                readOnly = false;
            }
        }
        return {readOnly,cancelPermission};
    }

    handleIssueRejectReasonSet(reasonSet) {
        const {issueDetail, returnToState} = this.state;
        if (returnToState) {
            let newData = null;
            const currentTime = new Date().format('yyyy-MM-dd HH:mm:ss');
            if (returnToState == 128) {
                newData = {
                    verifyDescription: null,
                    verifyResult: null,
                    solveRejectReason: reasonSet,
                    solveRejectTime: currentTime
                };
            } else if (returnToState == 32) {
                newData = {
                    verifyPersonId: '',
                    solveTasks: [],
                    analyzeRejectReason: reasonSet,
                    analyzeRejectTime: currentTime
                };
            } else if (returnToState == 2) {
                newData = {
                    analyzeDescription: null,
                    dueTime: undefined,
                    priority: 2,
                    solvePersonId: '',
                    analyzePersonId: '',
                    raiseRejectReason: reasonSet,
                    raiseRejectTime: currentTime,
                    issueReasons: []
                };
            }

            if (issueDetail) {
                newData = Object.assign({}, issueDetail, newData);
            }
            if (newData) {
                this.handleEditIssue(newData, returnToState);
            }
        }
    }

    handleShowOrHideReasonSetModal(visible) {
        this.setState({
            reasonSetModalVisible: visible
        });
    }

    handleShowOrHideRaiseIssueFormClick() {
        const {isShowRaiseIssueFormFlag} = this.state;
        this.setState({
            isShowRaiseIssueFormFlag: !isShowRaiseIssueFormFlag
        });
    }

    handleShowOrHideAnalyzeIssueFormClick() {
        const {isShowAnalyzeIssueFormFlag} = this.state;
        this.setState({
            isShowAnalyzeIssueFormFlag: !isShowAnalyzeIssueFormFlag
        });
    }

    handleShowOrHideDistributeIssueFormClick(){
        const {isShowDistributeIssueFormFlag} = this.state;
        this.setState({
            isShowDistributeIssueFormFlag: !isShowDistributeIssueFormFlag
        });
    }

    handleShowOrHideSolveIssueFormClick() {
        const {isShowSolveIssueFormFlag} = this.state;
        this.setState({
            isShowSolveIssueFormFlag: !isShowSolveIssueFormFlag
        });
    }

    handleShowOrHideVerifyIssueFormClick() {
        const {isShowVerifyIssueFormFlag} = this.state;
        this.setState({
            isShowVerifyIssueFormFlag: !isShowVerifyIssueFormFlag
        });
    }

    handleSetIssueTitleChange(e) {
        this.setState({
            issueTitle: e.target.value
        });
    }

    getIssueTypesOrReasonsRequest() {
        const {issueTypesOrReasons, listIssueTypesOrReasonsRequest} = this.props;
        if (!issueTypesOrReasons || !issueTypesOrReasons.length) {
            listIssueTypesOrReasonsRequest(['issueTypes,issueReasons']);
        }
    }

    handleCreateRaiseIssue(data) {
        this.handleEditIssue(data, 4);
    }

    handleSaveRaiseIssueDraft(data) {
        this.handleEditIssue(data, 2);
    }

    handleCreateDistributeIssue(data) {
        this.handleEditIssue(data, 16);
    }

    handleSaveDistributeIssueDraft(data) {
        this.handleEditIssue(data, 8);
    }

    handleReturnDistributeIssue() {
        this.setState({
            returnToState: 2,
            reasonSetModalVisible: true
        });
    }

    handleCreateAnalyzeIssue(data) {
        this.handleEditIssue(data, 64);
    }

    handleSaveAnalyzeIssueDraft(data) {
        this.handleEditIssue(data, 32);
    }

    handleReturnAnalyzeIssue() {
        this.setState({
            returnToState: 2,
            reasonSetModalVisible: true
        });
    }

    handleCreateSolveIssue(data) {
        this.handleEditIssue(data, 256);
    }

    handleSaveSolveIssueDraft(data) {
        this.handleEditIssue(data, 128);
    }

    handleReturnSolveIssue() {
        this.setState({
            returnToState: 32,
            reasonSetModalVisible: true
        });
    }

    handleCreateVerifyIssue(data) {
        const {lang} = this.props;
        if(data && data.verifyResult == lang.valid){
            this.handleEditIssue(data, 1024);
        }else{
            this.handleEditIssue(data, 128);
        }
    }

    handleSaveVerifyIssueDraft(data) {
        this.handleEditIssue(data, 512);
    }

    handleReturnVerifyIssue() {
        this.setState({
            returnToState: 128,
            reasonSetModalVisible: true
        });
    }

    handleEditIssue(detail, state) {
        if (!detail) {
            return;
        }
        const {lang} = this.props;
        const {issueId} = this.props.params;
        const {issueTitle,issueState} = this.state;
        if (!issueTitle) {
            Modal.error({
                title: lang.issueTitleNotNull
            });
            return;
        }
        if (!issueId) {
            Modal.error({
                title: lang.issueProcessNotExist
            });
            return;
        }
        const isReturn = (state == 2 || state == 32 || state == 128) && state < issueState;
        if(isReturn){
            this.submitFormRequest(detail, state);
        }else{
            let confirmTitle = lang.confirmSubmitForm;
            if(state >= issueState){
                switch (state){
                    case 2:
                        confirmTitle = lang.confirmSaveRaiseIssueForm;
                        break;
                    case 4:
                        confirmTitle = lang.confirmSubmitRaiseIssueForm;
                        break;
                    case 8:
                        confirmTitle = lang.confirmSaveDistributeIssueForm;
                        break;
                    case 16:
                        confirmTitle = lang.confirmSubmitDistributeIssueForm;
                        break;
                    case 32:
                        confirmTitle = lang.confirmSaveAnalyzeIssueForm;
                        break;
                    case 64:
                        confirmTitle = lang.confirmSubmitAnalyzeIssueForm;
                        break;
                    case 128:
                        confirmTitle = lang.confirmSaveSolveIssueForm;
                        break;
                    case 256:
                        confirmTitle = lang.confirmSubmitSolveIssueForm;
                        break;
                    case 512:
                        confirmTitle = lang.confirmSaveVerifyIssueForm;
                        break;
                    case 1024:
                        confirmTitle = lang.confirmSubmitVerifyIssueForm;
                        break;
                }
            }
            confirm({
                title: confirmTitle,
                onOk: () => {
                    this.submitFormRequest(detail, state);
                },
                onCancel() {
                },
            });
        }
    }

    submitFormRequest(detail,state){
        const {lang} = this.props;
        const {issueId} = this.props.params;
        const {issueTitle, issueState,startedAt,updatedAt,finishedAt} = this.state;
        const {priority, dueTime} =  detail || {};
        const currentTime = new Date().format('yyyy-MM-dd HH:mm:ss');
        const isReturn = (state == 2 || state == 32 || state == 128) && state < issueState;
        const isSave = (state == 2 || state == 32 || state == 128) && state >= issueState;
        const isSubmit = (state == 4 || state == 64 || state == 256) && state >= issueState;
        const issue = {
            id: issueId,
            title: issueTitle,
            priority: priority || 2,
            dueTime: dueTime,
            state: state,
            category: "QS",
            detail: detail
        };

        if (state == 2 || state == 4) {
            if(isSubmit){
                issue.startedAt = currentTime;
            }else{
                issue.startedAt = startedAt;
            }
        } else if (state == 1024) {
            issue.finishedAt  = currentTime;
        } else {
            issue.updatedAt = currentTime;
        }
        issueApi.editIssue({issue, issueId}).then(({request, body}) => {
            if (this.isMountedFlag) {
                let promptMes = lang.editSuccessfully;
                if (isSave) {
                    promptMes = lang.saveSuccess;
                    this.setState({
                        issueState: state,
                        startedAt: issue.startedAt,
                        updatedAt,
                        finishedAt,
                        issueDetail: body.issue.detail
                    });
                } else {
                    if (isReturn) {
                        promptMes = lang.returnSuccessfully;
                    }
                    this.context.router.push(`/PSProcess/issues/aboutMe`);
                }
                message.success(promptMes);
            }
        }).catch(err => {
            if (this.isMountedFlag) {
                this.props.setError(err);
            }
        });
    }

    getIssueProcessDetailByIssueId() {
        const {issueId} = this.props.params;
        this.setState({
            isLoadingFlag: true
        },() => {
            issueApi.viewIssue(issueId).then(({request, body}) => {
                if (this.isMountedFlag) {
                    const issue = body.issue;
                    this.setState({
                        issueTitle: issue.title,
                        issueState: issue.state,
                        startedAt: issue.startedAt,
                        updatedAt: issue.updatedAt,
                        finishedAt: issue.finishedAt,
                        issueDetail: issue.detail,
                        isLoadingFlag: false
                    });
                }
            }).catch(err => {
                if (this.isMountedFlag) {
                    this.setState({
                        isLoadingFlag: false
                    });
                    this.props.setError(err);
                }
            });
        });
    }

    handleCancelCurrentIssueProcess() {
        const {lang} = this.props;
        const {issueId} = this.props.params;
        if (!issueId) {
            return;
        }
        const {issueTitle} = this.state;
        let title = issueTitle + '...';
        if (issueTitle && issueTitle.length > 5) {
            title = issueTitle.substring(0, 5) + '...';
        }
        confirm({
            title: lang.sureCancelIssue(title),
            onOk: () => {
                issueApi.deleteIssue(issueId).then(({request, body}) => {
                    if (this.isMountedFlag) {
                        message.success(lang.cancelSuccessfully);
                    }
                }).catch(err => {
                    if (this.isMountedFlag) {
                        this.props.setError(err);
                    }
                });
            },
            onCancel() {
            },
        });
    }
}

ViewIssueDetailPage.contextTypes = {
    router: PropTypes.object.isRequired
};

export default reduxUtility.connectComponent({
    component: ViewIssueDetailPage,
    stateProps: [
        'lang',
        'appState',
        'models',
        'users',
        'issueTypesOrReasons'
    ],
    actionProps: [
        'setError',
        'listIssueTypesOrReasonsRequest',
        'userListDataRequest'
    ]
});