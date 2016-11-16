/**
 * Created by benyue.liu on 2016/10/25.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as typeUtility from '../utilities/typeUtility';
import * as jsonUtility from '../utilities/jsonUtility';
import {Steps,Button,Form,Input,DatePicker,Select,message} from 'antd';
const Step = Steps.Step;
const FormItem = Form.Item;
const Option = Select.Option;

import RaiseIssueBox from '../components/RaiseIssueBox';
import * as issueApi from '../apis/issueApi';

class InitiatingProcessPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            issueDetail: null,
            issueTitle: null,
            priority: 2,
            issues: null,
            issueId: null,
            dueTime: undefined
        };
    }

    render(){
        const {lang} = this.props;
        const {issueDetail,issueTitle,dueTime,priority} = this.state;
        const formItemLayout = {
            labelCol: { span: 3 },
            wrapperCol: { span: 20,offset: 1}
        };
        return (
            <div style={{paddingTop: '10px'}} className="v-ps-form-content">
                <Form form={this.props.form} horizontal>
                    <FormItem required {...formItemLayout} label={lang.title}>
                        <Input value={issueTitle} placeholder={lang.title} onChange={this.handleSetIssueTitleChange.bind(this)}/>
                    </FormItem>
                    <FormItem {...formItemLayout} label={lang.completedAt}>
                        <DatePicker showTime value={dueTime} format='yyyy-MM-dd HH:mm:ss' onChange={this.handleSetCompleteTimeChange.bind(this)}/>
                    </FormItem>
                    <FormItem {...formItemLayout} label={lang.priority}>
                        <Select value={priority} onChange={this.handleSelectSetPriorityChange.bind(this)}>
                            <Option key="low" value={1}>{lang.low}</Option>
                            <Option key="normal" value={2}>{lang.normal}</Option>
                            <Option key="high" value={4}>{lang.high}</Option>
                        </Select>
                    </FormItem>
                </Form>
                <Steps direction="vertical" current={0}>
                    <Step title={lang.raiseIssue} description={<RaiseIssueBox formData={issueDetail} isEdit={true} onChange={this.handleCreateRaiseIssue.bind(this)}
                                                                              onSave={this.handleSaveIssueDraft.bind(this)}/>}>
                    </Step>
                </Steps>
            </div>
        )
    }

    componentDidMount(){
        const {users,userListDataRequest} = this.props;
        this.isMountedFlag = true;
        this.getAboutMeIssueList();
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

    handleSaveIssueDraft(data){
        this.handleCreateIssue(data,2);
    }

    handleCreateRaiseIssue(data){
        this.handleCreateIssue(data,4);
    }

    handleCreateIssue(detail,state) {
        if (!detail) {
            return;
        }
        const {lang,appState} = this.props;
        const {shopId} = this.props.params;
        const {issueTitle, priority, dueTime,issueId} = this.state;
        if(!issueTitle){
            message.error(lang.issueTitleNotNull,10);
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
            if(issueId){
                issue.id = issueId;
                issueApi.editIssue({issue,issueId}).then(({request,body}) => {
                    if(this.isMountedFlag){
                        message.success(lang.addSuccessfully);
                        this.context.router.push(`/shops/${shopId}/PSProcess/issueList/aboutMeProcess`);
                    }
                }).catch(err => {
                    if(this.isMountedFlag){
                        this.props.setError(err);
                    }
                });
            }else{
                issueApi.createIssue({issue}).then(({request, body}) => {
                    if (this.isMountedFlag) {
                        message.success(lang.addSuccessfully);
                        this.context.router.push(`/shops/${shopId}/PSProcess/issueList/aboutMeProcess`);
                    }
                }).catch(err => {
                    if (this.isMountedFlag) {
                        this.props.setError(err);
                    }
                });
            }
        }
    }

    getAboutMeIssueList() {
        issueApi.listPendingIssue().then(({request,body}) => {
            if(this.isMountedFlag){
                const issues = body.issues;
                this.initFormData(issues);
            }
        }).catch(err => {
            if(this.isMountedFlag){
                this.props.setError(err);
            }
        });
    }

    initFormData(issues){
        if(issues && issues.length){
            let isContinueFlag = true;
            issues.forEach(item => {
                if(isContinueFlag && (item.state == 2 || item == 1)){
                    isContinueFlag = false;
                    const time = item.dueTime;
                    let dueTime = undefined,detail = item.detail;
                    if(time){
                        dueTime = time.substring(0,10) + ' ' + time.substring(11,19);
                    }
                    if (detail && typeUtility.isString(detail)) {
                        detail = jsonUtility.parse(detail);
                    }
                    this.setState({
                        issueDetail: detail,
                        issueTitle: item.title,
                        issueId: item.id,
                        priority: item.priority,
                        dueTime: dueTime
                    });
                }
            });
        }
    }
}

InitiatingProcessPage.contextTypes = {
    router: PropTypes.object.isRequired
};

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