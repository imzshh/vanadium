/**
 * Created by benyue.liu on 2016/10/24.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import {Modal,Menu,Input,Button,Form,Select,Icon,message} from 'antd';
const FormItem = Form.Item;
const Option = Select.Option;

import IssueDescriptionBox from './IssueDescriptionBox';
import IssueDescriptionFormModal from './IssueDescriptionFormModal';

class AnalyzeIssueBox extends Component {

    constructor(props){
        super(props);
        this.state = {
            selectedReasons: [],
            analyzeDescription: {},
            solvePersonId: undefined,
            reasonSetModalVisible: false
        };
    }

    render(){
        const {lang,style,users,isEdit} = this.props;
        const {selectedReasons,solvePersonId,analyzeDescription,reasonSetModalVisible} = this.state;
        const loopSelect = (data,getType) => {
            const optionHtml = [];
            if(!data){
                return optionHtml;
            }
            data.map((item) => {
                let value = item.id;
                if(getType == 'id'){
                    value = item.id;
                }else if(getType == 'name'){
                    value = item.name;
                }
                optionHtml.push(<Option key={item.id} value={value}>{item.name}</Option>);
            });
            return optionHtml;

        };
        const formItemLayout = {
            labelCol: { span: 2 },
            wrapperCol: { span: 21,offset: 1}
        };
        const {issueReasons} = this.getIssueReasons();
        const solvePersons = [];
        let solvePersonName = '';
        if(users && users.count()){
            users.map(user => {
                if(!isEdit && solvePersonId == user.get('id')){
                    solvePersonName = user.get('account');
                }
                const item = {
                    id: user.get('id'),
                    name: user.get('account')
                };
                solvePersons.push(item);
            });
        }
        return (
            <div style={style}>
                <Form form={this.props.form} horizontal>
                    <FormItem required {...formItemLayout} label={lang.issueReason}>
                        {
                            isEdit ?
                                <Select multiple placeholder={lang.pleaseSelectReasons} value={selectedReasons} onChange={this.handleSelectIssueReasonsChange.bind(this)}>
                                    {loopSelect(issueReasons,'name')}
                                </Select> : <div>{selectedReasons.join(',')}</div>
                        }
                    </FormItem>
                    <FormItem {...formItemLayout} label={lang.analyzeDescription} style={{lineHeight: 0}}>
                        <IssueDescriptionBox data={analyzeDescription} isEdit={isEdit} onChange={this.handleSetAnalyzeDescriptionChange.bind(this)}/>
                    </FormItem>
                    <FormItem required {...formItemLayout} label={lang.solvePerson}>
                        {
                            isEdit ?
                                <Select placeholder={lang.pleaseSelectSolvePerson} value={solvePersonId} onChange={this.handleSelectSolvePersonIdChange.bind(this)}>
                                    {loopSelect(solvePersons,'id')}
                                </Select> : <div>{solvePersonName}</div>
                        }
                    </FormItem>
                    {
                        isEdit ?
                            <FormItem {...formItemLayout} label={<div></div>}>
                                <div className="v-toolbar">
                                    <Button onClick={this.handleSubmitAnalyzeIssueFormData.bind(this)}>{lang.submit}</Button>
                                    <Button onClick={this.handleSaveAnalyzeIssueFormDataDraft.bind(this)}>{lang.saveDraft}</Button>
                                    <Button onClick={this.handleReturnAnalyzeIssue.bind(this)}>{lang.return}</Button>
                                    <IssueDescriptionFormModal visible={reasonSetModalVisible} onChange={this.handleRaiseRejectReasonSet.bind(this)} onShowModal={this.handleShowOrHideReasonSetModal.bind(this)}/>
                                </div>
                            </FormItem> : ''
                    }
                </Form>
            </div>
        )
    }

    componentWillMount(){
        this.initPageSettingState(this.props);
    }

    componentWillReceiveProps(nextProps){
        if(nextProps.formData != this.props.formData){
            this.initPageSettingState(nextProps);
        }
    }

    initPageSettingState(nowProps){
        const {formData} = nowProps;
        if(formData){
            this.setState({
                selectedReasons: formData.issueReasons || [],
                analyzeDescription: formData.analyzeDescription || {},
                solvePersonId: formData.solvePersonId,
            });
        }
    }

    handleRaiseRejectReasonSet(reasonData){
        const {formData,onReturn} = this.props;
        let newData = {
            analyzeDescription: {},
            solvePersonId: '',
            raiseRejectReason: reasonData,
            issueReasons: []
        };
        if(formData){
            newData = Object.assign({},formData,newData);
        }
        if(onReturn){
            onReturn(newData);
        }
    }

    handleReturnAnalyzeIssue(){
        this.setState({
            reasonSetModalVisible: true
        });
    }

    handleShowOrHideReasonSetModal(visible){
        this.setState({
            reasonSetModalVisible: visible
        });
    }

    handleSelectSolvePersonIdChange(selectedKeys){
        this.setState({
            solvePersonId: selectedKeys
        });
    }

    handleSelectIssueReasonsChange(selectedKeys){
        this.setState({
            selectedReasons: selectedKeys
        });
    }

    handleSetAnalyzeDescriptionChange(description){
        this.setState({
            analyzeDescription: description
        });
    }

    handleSubmitAnalyzeIssueFormData(){
        const {onChange,lang} = this.props;
        const {selectedReasons,solvePersonId} = this.state;
        if(!selectedReasons || !selectedReasons.length){
            message.error(lang.issueReasonNotNull);
            return;
        }
        if(!solvePersonId){
            message.error(lang.solvePersonNotNull);
            return;
        }
        if(onChange){
            const issue = this.trimAnalyzeIssue();
            onChange(issue);
        }
    }

    handleSaveAnalyzeIssueFormDataDraft(){
        const {onSave} = this.props;
        if(onSave){
            const issue = this.trimAnalyzeIssue();
            onSave(issue);
        }
    }

    trimAnalyzeIssue(){
        const {formData} = this.props;
        const {selectedReasons,analyzeDescription,solvePersonId} = this.state;
        let newData = {analyzeDescription,solvePersonId,issueReasons:selectedReasons};
        if(formData){
            newData = Object.assign({},formData,newData);
        }
        return newData;
    }

    getIssueReasons(){
        const {issueTypesOrReasons} = this.props;
        let issueReasons = [],listId = null;
        if(issueTypesOrReasons && issueTypesOrReasons.length){
            issueTypesOrReasons.forEach(item => {
                if(item.code == 'issueReasons'){
                    issueReasons = item.items;
                    listId = item.id;
                }
            });
        }
        return {issueReasons,listId};
    }
}

export default reduxUtility.connectComponent({
    component: AnalyzeIssueBox,
    stateProps: [
        'lang',
        'users',
        'issueTypesOrReasons'
    ],
    actionProps: []
});