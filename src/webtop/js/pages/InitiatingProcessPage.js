/**
 * Created by benyue.liu on 2016/10/25.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import {Steps,Button,Form,Input,DatePicker,Select,message} from 'antd';
const Step = Steps.Step;
const FormItem = Form.Item;
const Option = Select.Option;

import RaiseIssueBox from '../components/RaiseIssueBox';
import AnalyzeIssueBox from '../components/AnalyzeIssueBox';
import VerifyIssueBox from '../components/VerifyIssueBox';
import SolveIssueBox from '../components/SolveIssueBox';
import * as issueApi from '../apis/issueApi';

class InitiatingProcessPage extends Component {

    constructor(props){
        super(props);
        const {lang} = this.props;
        this.state = {
            issueDetail: null,
            issueTitle: '',
            issueId: null,
            priority: 'normal',
            dueTime: undefined,
            issueState: lang.raising
        };
    }

    render(){
        const {lang} = this.props;
        const {issueDetail,issueState,issueTitle,dueTime,priority} = this.state;
        const formItemLayout = {
            labelCol: { span: 3 },
            wrapperCol: { span: 20,offset: 1}
        };
        let current = 0;
        switch (issueState){
            case lang.raising:
                current = 0;
                break;
            case lang.analyzing:
                current = 1;
                break;
            case lang.solving:
                current = 2;
                break;
            case lang.verifying:
                current = 3;
                break;
            case lang.completed:
                current = 4;
                break;
            default:
                current = 0;
                break;
        }
        return (
            <div style={{paddingTop: '10px'}}>
                <Form form={this.props.form} horizontal>
                    <FormItem {...formItemLayout} label={lang.title}>
                        <Input value={issueTitle} onChange={this.handleSetIssueTitleChange.bind(this)}/>
                    </FormItem>
                    <FormItem {...formItemLayout} label={lang.completedAt}>
                        <DatePicker showTime value={dueTime} format='yyyy-MM-dd HH:mm:ss' onChange={this.handleSetCompleteTimeChange.bind(this)}/>
                    </FormItem>
                    <FormItem {...formItemLayout} label={lang.priority}>
                        <Select value={priority} onChange={this.handleSelectSetPriorityChange.bind(this)}>
                            <Option key="low" value='low'>{lang.low}</Option>
                            <Option key="normal" value='normal'>{lang.normal}</Option>
                            <Option key="high" value='high'>{lang.high}</Option>
                        </Select>
                    </FormItem>
                </Form>
                <Steps direction="vertical" current={current}>
                    {
                        current >= 0 ?
                            <Step title={lang.raiseIssue} description={<RaiseIssueBox formData={issueDetail} isEdit={!(current > 0)} onChange={this.handleCreateRaiseIssue.bind(this)}/>}>
                            </Step> : []
                    }
                    {
                        current >= 1 ?
                            <Step title={lang.analyzeIssue} description={<AnalyzeIssueBox formData={issueDetail} isEdit={!(current > 1)} onChange={this.handleCreateAnalyzeIssue.bind(this)}
                                                                                          onReturn={this.handleReturnAnalyzeIssue.bind(this)}/>}>
                            </Step> : []
                    }
                    {
                        current >= 2 ?
                            <Step title={lang.solveIssue} description={<SolveIssueBox formData={issueDetail} isEdit={!(current > 2)} onChange={this.handleCreateSolveIssue.bind(this)}/>}
                                  onReturn={this.handleReturnSolveIssue.bind(this)}>
                            </Step> : []
                    }
                    {
                        current >= 3 ?
                            <Step title={lang.verifyIssue} description={<VerifyIssueBox formData={issueDetail} isEdit={!(current > 3)} onChange={this.handleCreateVerifyIssue.bind(this)}/>}
                                  onReturn={this.handleReturnVerifyIssue.bind(this)}>
                            </Step> : []
                    }
                </Steps>
            </div>
        )
    }

    componentDidMount(){
        const {users,userListDataRequest} = this.props;
        this.isMountedFlag = true;
        this.getIssueTypesOrReasonsRequest();
        if(!users.count()){
            userListDataRequest();
        }
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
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
        const {lang} = this.props;
        this.handleCreateIssue(data,lang.analyzing);
    }

    handleCreateAnalyzeIssue(data){
        const {lang} = this.props;
        this.handleEditIssue(data,lang.solving);
    }

    handleReturnAnalyzeIssue(data){
        const {lang} = this.props;
        this.handleEditIssue(data,lang.raising);
    }

    handleCreateSolveIssue(data){
        const {lang} = this.props;
        this.handleEditIssue(data,lang.verifying);
    }

    handleReturnSolveIssue(data){
        const {lang} = this.props;
        this.handleEditIssue(data,lang.analyzing);
    }

    handleCreateVerifyIssue(data){
        const {lang} = this.props;
        this.handleEditIssue(data,lang.completed);
    }

    handleReturnVerifyIssue(data){
        const {lang} = this.props;
        this.handleEditIssue(data,lang.solving);
    }

    handleCreateIssue(detail,state) {
        if (!detail) {
            return;
        }
        const {lang, appState} = this.props;
        const {issueTitle, priority, dueTime} = this.state;
        if (!issueTitle || !dueTime) {
            return;
        }
        if (appState && appState.appLoaded && appState.currentUser) {
            const newDetail = Object.assign({}, detail, {raisePersonId: appState.currentUser.id});
            const issue = {
                title: issueTitle,
                priority: priority,
                dueTime: dueTime,
                state: state,
                category: "QS",
                detail: newDetail
            };
            issueApi.createIssue({issue}).then(({request, body}) => {
                if (this.isMountedFlag) {
                    const issue = body.issue;
                    message.success(lang.addSuccessfully);
                    this.setState({
                        issueState: state,
                        issueId: issue.id,
                        issueDetail: detail
                    });
                }
            }).catch(err => {
                if (this.isMountedFlag) {
                    this.props.setError(err);
                }
            });
        }
    }

    handleEditIssue(detail,state){
        if(!detail){
            return;
        }
        const {lang} = this.props;
        const {issueTitle,priority,dueTime,issueId} = this.state;
        if(!issueTitle || !dueTime || !issueId){
            return;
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
                message.success(lang.editSuccessfully);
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
}

export default reduxUtility.connectComponent({
    component: InitiatingProcessPage,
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