/**
 * Created by benyue.liu on 2016/10/24.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import { Modal, Menu, Input, Button, Form, Radio, Icon, message } from 'antd';
const FormItem = Form.Item;
const RadioGroup = Radio.Group;

import IssueDescriptionBox from './IssueDescriptionBox';

class VerifyIssueBox extends Component {
    constructor(props) {
        super(props);
        const { lang } = this.props;
        this.state = {
            verifyResult: lang.valid,
            verifyDescription: {},
        };
    }

    render() {
        const { lang, style, isEdit } = this.props;
        const { verifyResult, verifyDescription } = this.state;
        const formItemLayout = {
            labelCol: { span: 3 },
            wrapperCol: { span: 21 },
        };
        const formItemLayoutNotLabel = {
            wrapperCol: { span: 21, offset: 3 },
        };
        return (
            <div style={style}>
                <Form horizontal>
                    <FormItem {...formItemLayout} label={lang.verifyResult} required>
                        <RadioGroup onChange={this.handleSelectVerifyResultChange.bind(this)} disabled={!isEdit} value={verifyResult}>
                            <Radio key="valid" value={lang.valid}>
                                {lang.valid}
                            </Radio>
                            <Radio key="partlyValid" value={lang.partlyValid}>
                                {lang.partlyValid}
                            </Radio>
                            <Radio key="invalid" value={lang.invalid}>
                                {lang.invalid}
                            </Radio>
                        </RadioGroup>
                    </FormItem>
                    <FormItem {...formItemLayout} label={lang.verifyDescription} style={{ lineHeight: 0 }}>
                        <IssueDescriptionBox isEdit={isEdit} data={verifyDescription} onChange={this.handleSetIssueDescriptionChange.bind(this)} />
                    </FormItem>
                    {isEdit ? (
                        <FormItem {...formItemLayoutNotLabel}>
                            <div className="v-toolbar">
                                <Button type="primary" onClick={this.handleSubmitVerifyIssueFormData.bind(this)}>
                                    {lang.submit}
                                </Button>
                                <Button onClick={this.handleSaveVerifyIssueFormDataDraft.bind(this)}>{lang.saveDraft}</Button>
                                <Button onClick={this.handleReturnVerifyIssue.bind(this)}>{lang.return}</Button>
                            </div>
                        </FormItem>
                    ) : (
                        ''
                    )}
                </Form>
            </div>
        );
    }

    componentWillMount() {
        this.initPageSettingState(this.props);
    }

    componentWillReceiveProps(nextProps) {
        if (nextProps.formData != this.props.formData) {
            this.initPageSettingState(nextProps);
        }
    }

    initPageSettingState(nowProps) {
        const { formData } = nowProps;
        if (formData) {
            this.setState({
                verifyResult: formData.verifyResult || '',
                verifyDescription: formData.verifyDescription || {},
            });
        }
    }

    handleReturnVerifyIssue() {
        const { onReturn } = this.props;
        if (onReturn) {
            onReturn();
        }
    }

    handleSelectVerifyResultChange(e) {
        this.setState({
            verifyResult: e.target.value,
        });
    }

    handleSetIssueDescriptionChange(description) {
        this.setState({
            verifyDescription: description,
        });
    }

    handleSubmitVerifyIssueFormData() {
        const { onChange } = this.props;
        if (onChange) {
            const issue = this.trimVerifyIssue();
            onChange(issue);
        }
    }

    handleSaveVerifyIssueFormDataDraft() {
        const { onSave } = this.props;
        if (onSave) {
            const issue = this.trimVerifyIssue();
            onSave(issue);
        }
    }

    trimVerifyIssue() {
        const { formData, lang } = this.props;
        const { verifyDescription, verifyResult } = this.state;
        let newData = { verifyDescription, verifyResult };
        if (verifyResult != lang.valid) {
            return formData;
        }
        if (formData) {
            newData = Object.assign({}, formData, newData);
        }
        return newData;
    }
}

export default reduxUtility.connectComponent({
    component: VerifyIssueBox,
    stateProps: ['lang'],
    actionProps: [],
});
