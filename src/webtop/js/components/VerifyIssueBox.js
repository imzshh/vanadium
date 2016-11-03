/**
 * Created by benyue.liu on 2016/10/24.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import {Modal,Menu,Input,Button,Form,Radio,Icon,message} from 'antd';
const FormItem = Form.Item;
const RadioGroup = Radio.Group;

import IssueDescriptionBox from './IssueDescriptionBox';
import IssueDescriptionFormModal from './IssueDescriptionFormModal';

class VerifyIssueBox extends Component {

    constructor(props){
        super(props);
        const {lang} = this.props;
        this.state = {
            verifyResult: lang.valid,
            verifyDescription: {},
            reasonSetModalVisible: false
        };
    }

    render(){
        const {lang,style,isEdit} = this.props;
        const {verifyResult,verifyDescription,reasonSetModalVisible} = this.state;
        const formItemLayout = {
            labelCol: { span: 2 },
            wrapperCol: { span: 21,offset: 1}
        };
        return (
            <div style={style}>
                <Form form={this.props.form} horizontal>
                    <FormItem {...formItemLayout} label={lang.verifyResult}>
                        <RadioGroup onChange={this.handleSelectVerifyResultChange.bind(this)} disabled={!isEdit} value={verifyResult}>
                            <Radio key="valid" value={lang.valid}>{lang.valid}</Radio>
                            <Radio key="partlyValid" value={lang.partlyValid}>{lang.partlyValid}</Radio>
                            <Radio key="invalid" value={lang.invalid}>{lang.invalid}</Radio>
                        </RadioGroup>
                    </FormItem>
                    <FormItem {...formItemLayout} label={lang.verifyDescription} style={{lineHeight: 0}}>
                        <IssueDescriptionBox isEdit={isEdit} data={verifyDescription} onChange={this.handleSetIssueDescriptionChange.bind(this)}/>
                    </FormItem>
                    {
                        isEdit ?
                            <FormItem {...formItemLayout} label={<div></div>}>
                                <div className="v-toolbar">
                                    <Button onClick={this.handleSubmitVerifyIssueFormData.bind(this)}>{lang.submit}</Button>
                                    <Button onClick={this.handleSaveVerifyIssueFormDataDraft.bind(this)}>{lang.saveDraft}</Button>
                                    <Button onClick={this.handleReturnVerifyIssue.bind(this)}>{lang.return}</Button>
                                    <IssueDescriptionFormModal visible={reasonSetModalVisible} onChange={this.handleSolveRejectReasonSet.bind(this)} onShowModal={this.handleShowOrHideReasonSetModal.bind(this)}/>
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
                verifyResult: formData.verifyResult || '',
                verifyDescription: formData.verifyDescription || {}
            });
        }
    }

    handleSolveRejectReasonSet(reasonSet){
        const {formData,onReturn} = this.props;
        let newData = {
            verifyDescription: {},
            verifyResult: '',
            solveRejectReason: reasonSet
        };
        if(formData){
            newData = Object.assign({},formData,newData);
        }
        if(onReturn){
            onReturn(newData);
        }
    }

    handleReturnVerifyIssue(){
        this.setState({
            reasonSetModalVisible: true
        });
    }

    handleShowOrHideReasonSetModal(visible){
        this.setState({
            reasonSetModalVisible: visible
        });
    }

    handleSelectVerifyResultChange(e){
        this.setState({
            verifyResult: e.target.value
        });
    }

    handleSetIssueDescriptionChange(description){
        this.setState({
            verifyDescription: description
        });
    }

    handleSubmitVerifyIssueFormData(){
        const {onChange} = this.props;
        if(onChange){
            const issue = this.trimVerifyIssue();
            onChange(issue);
        }
    }

    handleSaveVerifyIssueFormDataDraft(){
        const {onSave} = this.props;
        if(onSave){
            const issue = this.trimVerifyIssue();
            onSave(issue);
        }
    }

    trimVerifyIssue(){
        const {formData} = this.props;
        const {verifyDescription,verifyResult} = this.state;
        let newData = {verifyDescription,verifyResult};
        if(formData){
            newData = Object.assign({},formData,newData);
        }
        return newData;
    }
}

export default reduxUtility.connectComponent({
    component: VerifyIssueBox,
    stateProps: [
        'lang'
    ],
    actionProps: []
});