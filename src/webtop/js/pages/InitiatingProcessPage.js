/**
 * Created by benyue.liu on 2016/10/25.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as typeUtility from '../utilities/typeUtility';
import * as jsonUtility from '../utilities/jsonUtility';
import * as webtopUtility from '../utilities/webtopUtility';
import {Steps,Button,Form,Input,DatePicker,Modal,Select,message} from 'antd';
const Step = Steps.Step;
const FormItem = Form.Item;
const Option = Select.Option;
const confirm = Modal.confirm;

import RaiseIssueBox from '../components/RaiseIssueBox';
import * as issueApi from '../apis/issueApi';

class InitiatingProcessPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            issueDetail: null,
            issueTitle: null,
            issues: null,
            issueId: null
        };
    }

    render(){
        const {lang} = this.props;
        const {issueDetail,issueTitle} = this.state;
        const formItemLayout = {
            labelCol: { span: 4 },
            wrapperCol: { span: 20}
        };
        return (
            <div style={{paddingTop: '10px'}} className="v-ps-form-content">
                <Form form={this.props.form} horizontal>
                    <FormItem required {...formItemLayout} label={lang.title}>
                        <Input value={issueTitle} placeholder={lang.title} onChange={this.handleSetIssueTitleChange.bind(this)}/>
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

    componentWillMount(){
        const {appState} = this.props;
        const isLite = webtopUtility.isLiteApp(appState);
        if(isLite){
            this.context.router.push('/liteInfo');
        }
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

    getIssueTypesOrReasonsRequest(){
        const {issueTypesOrReasons,listIssueTypesOrReasonsRequest} = this.props;
        if(!issueTypesOrReasons || !issueTypesOrReasons.length){
            listIssueTypesOrReasonsRequest(['issueTypes,issueReasons']);
        }
    }

    handleSaveIssueDraft(data){
        const {lang} = this.props;
        confirm({
            title: lang.confirmSaveRaiseIssueForm,
            onOk: () => {
                this.handleCreateIssue(data,2);
            },
            onCancel() {
            },
        });
    }

    handleCreateRaiseIssue(data){
        const {lang} = this.props;
        confirm({
            title: lang.confirmSubmitRaiseIssueForm,
            onOk: () => {
                this.handleCreateIssue(data,4);
            },
            onCancel() {
            },
        });
    }

    handleCreateIssue(detail,state) {
        if (!detail) {
            return;
        }
        const {lang,appState} = this.props;
        const {issueTitle,issueId} = this.state;
        if(!issueTitle){
            Modal.error({
                title: lang.issueTitleNotNull
            });
            return;
        }
        if (appState && appState.appLoaded && appState.currentUser) {
            const currentTime = new Date().format('yyyy-MM-dd HH:mm:ss');
            const newDetail = Object.assign({}, detail, {raisePersonId: appState.currentUser.id});
            const issue = {
                title: issueTitle,
                priority: 2,
                state: state,
                category: "QS",
                detail: newDetail
            };
            if(state == 2){
                issue.updatedAt = currentTime;
            }else if(state == 4){
                issue.startedAt = currentTime;
            }
            if(issueId){
                issue.id = issueId;
                issueApi.editIssue({issue,issueId}).then(({request,body}) => {
                    if(this.isMountedFlag){
                        message.success(lang.addSuccessfully);
                        this.context.router.push(`/PSProcess/issueList/aboutMeProcess`);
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
                        this.context.router.push(`/PSProcess/issueList/aboutMeProcess`);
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
                    let detail = item.detail;
                    if (detail && typeUtility.isString(detail)) {
                        detail = jsonUtility.parse(detail);
                    }
                    this.setState({
                        issueDetail: detail,
                        issueTitle: item.title,
                        issueId: item.id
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