/**
 * Created by benyue.liu on 2016/10/28.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import {Steps,Button,Form,Input,Modal,DatePicker,Select,Icon,message} from 'antd';
const Step = Steps.Step;
const FormItem = Form.Item;
const Option = Select.Option;
const confirm = Modal.confirm;

import RaiseIssueBox from '../components/RaiseIssueBox';
import AnalyzeIssueBox from '../components/AnalyzeIssueBox';
import VerifyIssueBox from '../components/VerifyIssueBox';
import SolveIssueBox from '../components/SolveIssueBox';
import IssueDescriptionBox from '../components/IssueDescriptionBox';
import IssueDescriptionFormModal from '../components/IssueDescriptionFormModal';
import * as issueApi from '../apis/issueApi';

class ViewIssueDetailPage extends Component {

    constructor(props){
        super(props);
        const {lang} = this.props;
        this.state = {
            issueDetail: null,
            issueTitle: '',
            priority: 2,
            isShowRaiseIssueFormFlag: true,
            isShowAnalyzeIssueFormFlag: true,
            isShowSolveIssueFormFlag: true,
            isShowVerifyIssueFormFlag: true,
            reasonSetModalVisible: false,
            dueTime: undefined,
            issueState: 1,
            returnToState: null
        };
    }

    render(){
        const {lang} = this.props;
        const {issueDetail,issueState,issueTitle,dueTime,priority,isShowRaiseIssueFormFlag,reasonSetModalVisible,
                isShowAnalyzeIssueFormFlag,isShowSolveIssueFormFlag,isShowVerifyIssueFormFlag} = this.state;
        const formItemLayout = {
            labelCol: { span: 3 },
            wrapperCol: { span: 20,offset: 1}
        };
        const spanStyle = {
            cursor: 'pointer'
        };
        const iconStyle = {
            marginLeft: '8px',
            fontSize: '10px'
        };
        let current = 0;
        switch (issueState){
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
            default:
                current = 0;
                break;
        }

        const readOnly = this.isMyIssueProcess(issueState,issueDetail);
        let priorityTitle = lang.normal;
        switch (priority){
            case 1:
                priorityTitle = lang.low;
                break;
            case 2:
                priorityTitle = lang.normal;
                break;
            case 4:
                priorityTitle = lang.high;
                break;
        }
        let rejectReason = null,rejectTime = null;
        if(issueDetail){
            if(issueDetail.raiseRejectReason){
                rejectReason = issueDetail.raiseRejectReason;
                rejectTime = issueDetail.raiseRejectTime;
            }
            if(issueDetail.analyzeRejectReason){
                rejectReason = issueDetail.analyzeRejectReason;
                rejectTime = issueDetail.analyzeRejectTime;
            }
            if(issueDetail.solveRejectReason){
                rejectReason = issueDetail.solveRejectReason;
                rejectTime = issueDetail.solveRejectTime;
            }
        }
        return (
            <div style={{paddingTop: '10px'}} className="v-ps-form-content">
                <Form form={this.props.form} horizontal>
                    <FormItem required {...formItemLayout} label={lang.title}>
                        {
                            current == 0 ?
                                <Input value={issueTitle} onChange={this.handleSetIssueTitleChange.bind(this)}/> :
                                issueTitle
                        }
                    </FormItem>
                    <FormItem {...formItemLayout} label={lang.completedAt}>
                        {
                            current == 0 ?
                                <DatePicker showTime value={dueTime} format='yyyy-MM-dd HH:mm:ss' onChange={this.handleSetCompleteTimeChange.bind(this)}/> :
                                dueTime
                        }
                    </FormItem>
                    <FormItem {...formItemLayout} label={lang.priority}>
                        {
                            current == 0 ?
                                <Select value={priority} onChange={this.handleSelectSetPriorityChange.bind(this)}>
                                    <Option key="low" value={1}>{lang.low}</Option>
                                    <Option key="normal" value={2}>{lang.normal}</Option>
                                    <Option key="high" value={4}>{lang.high}</Option>
                                </Select> : priorityTitle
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
                                <IssueDescriptionBox isEdit={false} style={{backgroundColor: '#FFFFE7'}} data={rejectReason}/>
                            </FormItem> : ''
                    }
                </Form>
                <Steps direction="vertical" current={current}>
                    {
                        current >= 0 ?
                            <Step title={<span style={spanStyle} onClick={this.handleShowOrHideRaiseIssueFormClick.bind(this)}>
                                                {lang.raiseIssue}<Icon type={isShowRaiseIssueFormFlag ? "caret-down" : "caret-right"} style={iconStyle}/></span>}
                                  description={isShowRaiseIssueFormFlag ? <RaiseIssueBox formData={issueDetail} isEdit={!readOnly && !(current > 0)} onChange={this.handleCreateRaiseIssue.bind(this)}
                                                                                          onSave={this.handleSaveRaiseIssueDraft.bind(this)}/> : ''}>
                            </Step> : []
                    }
                    {
                        current >= 1 ?
                            <Step title={<span style={spanStyle} onClick={this.handleShowOrHideAnalyzeIssueFormClick.bind(this)}>
                                                {lang.analyzeIssue}<Icon type={isShowAnalyzeIssueFormFlag ? "caret-down" : "caret-right"} style={iconStyle}/></span>}
                                  description={isShowAnalyzeIssueFormFlag ? <AnalyzeIssueBox formData={issueDetail} isEdit={!readOnly && !(current > 1)} onChange={this.handleCreateAnalyzeIssue.bind(this)}
                                                                                onReturn={this.handleReturnAnalyzeIssue.bind(this)} onSave={this.handleSaveAnalyzeIssueDraft.bind(this)}/> : ''}>
                            </Step> : []
                    }
                    {
                        current >= 2 ?
                            <Step title={<span style={spanStyle} onClick={this.handleShowOrHideSolveIssueFormClick.bind(this)}>
                                                {lang.solveIssue}<Icon type={isShowSolveIssueFormFlag ? "caret-down" : "caret-right"} style={iconStyle}/></span>}
                                  description={isShowSolveIssueFormFlag ? <SolveIssueBox formData={issueDetail} isEdit={!readOnly && !(current > 2)} onChange={this.handleCreateSolveIssue.bind(this)}
                                                                                onReturn={this.handleReturnSolveIssue.bind(this)} onSave={this.handleSaveSolveIssueDraft.bind(this)}/> : ''}>
                            </Step> : []
                    }
                    {
                        current >= 3 ?
                            <Step title={<span style={spanStyle} onClick={this.handleShowOrHideVerifyIssueFormClick.bind(this)}>
                                                {lang.verifyIssue}<Icon type={isShowVerifyIssueFormFlag ? "caret-down" : "caret-right"} style={iconStyle}/></span>}
                                  description={isShowVerifyIssueFormFlag ? <VerifyIssueBox formData={issueDetail} isEdit={!readOnly && !(current > 3)} onChange={this.handleCreateVerifyIssue.bind(this)}
                                                                                onReturn={this.handleReturnVerifyIssue.bind(this)} onSave={this.handleSaveVerifyIssueDraft.bind(this)}/> : ''}>
                            </Step> : []
                    }
                </Steps>
                {
                    readOnly ? '' :
                        <Form form={this.props.form} horizontal>
                            <FormItem {...formItemLayout} label={<div></div>}>
                                <Button style={{color: 'red'}} onClick={this.handleCancelIssueProcessClick.bind(this)}>{lang.cancelProcess}</Button>
                            </FormItem>
                        </Form>
                }
                <IssueDescriptionFormModal visible={reasonSetModalVisible} onChange={this.handleIssueRejectReasonSet.bind(this)} onShowModal={this.handleShowOrHideReasonSetModal.bind(this)}/>
            </div>
        )
    }

    componentDidMount(){
        const {users,userListDataRequest} = this.props;
        this.isMountedFlag = true;
        this.getIssueTypesOrReasonsRequest();
        this.getIssueProcessDetailByIssueId();
        if(!users.count()){
            userListDataRequest();
        }
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    isMyIssueProcess(state,detail){
        const {appState} = this.props;
        let readOnly = true;
        if(!detail){
            return readOnly;
        }
        if(appState && appState.appLoaded && appState.currentUser){
            const accountId = appState.currentUser.id;
            if ((state == 1 || state == 2) && accountId == detail.raisePersonId) {
                readOnly = false;
            }else if((state == 4 || state == 8) && accountId == detail.analyzePersonId){
                readOnly = false;
            }else if((state == 16 || state == 32) && accountId == detail.solvePersonId){
                readOnly = false;
            }else if((state == 64 || state == 128) && accountId == detail.verifyPersonId){
                readOnly = false;
            }
        }
        return readOnly;
    }

    handleIssueRejectReasonSet(reasonSet){
        const {issueDetail,returnToState} = this.state;
        if(returnToState){
            let newData = null;
            const currentTime = this.getCurrentDateString();
            if(returnToState == 32){
                newData = {
                    verifyDescription: null,
                    verifyResult: null,
                    solveRejectReason: reasonSet,
                    solveRejectTime: currentTime
                };
            }else if(returnToState == 8){
                newData = {
                    verifyPersonId: '',
                    solveTasks: [],
                    analyzeRejectReason: reasonSet,
                    analyzeRejectTime: currentTime
                };
            }else if(returnToState == 2){
                newData = {
                    analyzeDescription: null,
                    solvePersonId: '',
                    raiseRejectReason: reasonSet,
                    raiseRejectTime: currentTime,
                    issueReasons: []
                };
            }

            if(issueDetail){
                newData = Object.assign({},issueDetail,newData);
            }
            if(newData){
                this.handleEditIssue(newData,returnToState);
            }
        }
    }

    handleShowOrHideReasonSetModal(visible){
        this.setState({
            reasonSetModalVisible: visible
        });
    }

    handleShowOrHideRaiseIssueFormClick(){
        const {isShowRaiseIssueFormFlag} = this.state;
        this.setState({
            isShowRaiseIssueFormFlag: !isShowRaiseIssueFormFlag
        });
    }

    handleShowOrHideAnalyzeIssueFormClick(){
        const {isShowAnalyzeIssueFormFlag} = this.state;
        this.setState({
            isShowAnalyzeIssueFormFlag: !isShowAnalyzeIssueFormFlag
        });
    }

    handleShowOrHideSolveIssueFormClick(){
        const {isShowSolveIssueFormFlag} = this.state;
        this.setState({
            isShowSolveIssueFormFlag: !isShowSolveIssueFormFlag
        });
    }

    handleShowOrHideVerifyIssueFormClick(){
        const {isShowVerifyIssueFormFlag} = this.state;
        this.setState({
            isShowVerifyIssueFormFlag: !isShowVerifyIssueFormFlag
        });
    }

    handleSetIssueTitleChange(e){
        this.setState({
            issueTitle: e.target.value
        });
    }

    handleSetCompleteTimeChange(date,string){
        this.setState({
            dueTime: string || undefined
        });
    }

    handleSelectSetPriorityChange(key){
        this.setState({
            priority: key
        });
    }

    getIssueTypesOrReasonsRequest(){
        const {issueTypesOrReasons,listIssueTypesOrReasonsRequest} = this.props;
        if(!issueTypesOrReasons || !issueTypesOrReasons.length){
            listIssueTypesOrReasonsRequest(['issueTypes,issueReasons']);
        }
    }

    handleCreateRaiseIssue(data){
        this.handleEditIssue(data,4);
    }

    handleSaveRaiseIssueDraft(data){
        this.handleEditIssue(data,2);
    }

    handleCreateAnalyzeIssue(data){
        this.handleEditIssue(data,16);
    }

    handleSaveAnalyzeIssueDraft(data){
        this.handleEditIssue(data,8);
    }

    handleReturnAnalyzeIssue(){
        this.setState({
            returnToState: 2,
            reasonSetModalVisible: true
        });
    }

    handleCreateSolveIssue(data){
        this.handleEditIssue(data,64);
    }

    handleSaveSolveIssueDraft(data){
        this.handleEditIssue(data,32);
    }

    handleReturnSolveIssue(){
        this.setState({
            returnToState: 8,
            reasonSetModalVisible: true
        });
    }

    handleCreateVerifyIssue(data){
        this.handleEditIssue(data,256);
    }

    handleSaveVerifyIssueDraft(data){
        this.handleEditIssue(data,128);
    }

    handleReturnVerifyIssue(){
        this.setState({
            returnToState: 32,
            reasonSetModalVisible: true
        });
    }

    handleEditIssue(detail,state){
        if(!detail){
            return;
        }
        const {lang} = this.props;
        const {issueId} = this.props.params;
        const {issueTitle,priority,dueTime} = this.state;
        if(!issueTitle){
            message.error(lang.issueTitleNotNull);
            return;
        }
        if(!issueId){
            message.error(lang.issueProcessNotExist);
            return;
        }
        const currentTime = this.getCurrentDateString();
        if(!detail.raiseIssueTime && (state == 1 || state == 2)){
            detail.raiseIssueTime = currentTime;
        }else if(state == 256){
            detail.finishIssueTime = currentTime;
        }else{
            detail.updateIssueTime = currentTime;
        }
        const issue= {
            id: issueId,
            title : issueTitle,
            priority : priority,
            dueTime : dueTime,
            state : state ,
            category : "QS",
            detail : detail
        };
        issueApi.editIssue({issue,issueId}).then(({request,body}) => {
            if(this.isMountedFlag){
                let promptMes = lang.editSuccessfully;
                if(state == 2 || state == 8 || state == 32){
                    promptMes = lang.returnSuccessfully;
                }
                message.success(promptMes);
                this.setState({
                    issueState: state,
                    issueDetail: detail
                });
            }
        }).catch(err => {
            if(this.isMountedFlag){
                this.props.setError(err);
            }
        });
    }

    getIssueProcessDetailByIssueId(){
        const {issueId} = this.props.params;
        issueApi.viewIssue(issueId).then(({request,body}) => {
            if(this.isMountedFlag){
                const issue = body.issue;
                const time = issue.dueTime;
                let dueTime = undefined;
                if(time){
                    dueTime = time.substring(0,10) + ' ' + time.substring(11,19);
                }
                this.setState({
                    issueTitle: issue.title,
                    priority: issue.priority,
                    dueTime: dueTime,
                    issueState: issue.state,
                    issueDetail: issue.detail
                });
            }
        }).catch(err => {
            if(this.isMountedFlag){
                this.props.setError(err);
            }
        });
    }

    handleCancelIssueProcessClick(){
        const {lang} = this.props;
        const {issueId} = this.props.params;
        if(!issueId){
            return;
        }
        const {issueTitle} = this.state;
        let title = issueTitle + '...';
        if(issueTitle && issueTitle.length > 5){
            title = issueTitle.substring(0,5) + '...';
        }
        confirm({
            title: lang.sureCancelIssue(title),
            onOk:() => {
                issueApi.deleteIssue(issueId).then(({request,body}) => {
                    if(this.isMountedFlag){
                        message.success(lang.cancelSuccessfully);
                    }
                }).catch(err => {
                    if(this.isMountedFlag){
                        this.props.setError(err);
                    }
                });
            },
            onCancel() {},
        });
    }

    getCurrentDateString(){
        const date = new Date();
        const year = date.getFullYear();
        const month = date.getMonth() + 1 < 10 ? '0' + (date.getMonth() + 1): (date.getMonth() + 1);
        const day = date.getDate() < 10 ? '0' + date.getDate() : date.getDate();
        const hours = date.getHours() < 10 ? '0' + date.getHours() : date.getHours();
        const minutes = date.getMinutes() < 10 ? '0' + date.getMinutes() : date.getMinutes();
        const second = date.getSeconds() < 10 ? '0' + date.getSeconds() : date.getSeconds();
        return `${year}-${month}-${day} ${hours}:${minutes}:${second}`;
    }

    submitSuccessPromptByIssueState(issueState){
        const {lang} = this.props;
        let promptMes = lang.editSuccessfully;
         switch (issueState){
             case 1:
                 promptMes = lang.returnSuccessfully;
                 break;
             case 2:
                 promptMes = lang.returnSuccessfully;
                 break;
             case 4:
                 promptMes = lang.submitSuccessfully;
                 break;
             case 8:
                 promptMes = lang.returnSuccessfully;
                 break;
             case 16:
                 promptMes = lang.returnSuccessfully;
                 break;
             case 32:
                 promptMes = lang.returnSuccessfully;
                 break;
             case 64:
                 promptMes = lang.returnSuccessfully;
                 break;
             case 128:
                 promptMes = lang.returnSuccessfully;
                 break;
             case 256:
                 promptMes = lang.returnSuccessfully;
                 break;
             default:
                 promptMes = lang.returnSuccessfully;
                 break;
         }
         return promptMes;
    }
}

export default reduxUtility.connectComponent({
    component: ViewIssueDetailPage,
    stateProps: [
        'lang',
        'appState',
        'models',
        'groups',
        'users',
        'issueTypesOrReasons'
    ],
    actionProps: [
        'setError',
        'listIssueTypesOrReasonsRequest',
        'userListDataRequest'
    ]
});