/**
 * Created by benyue.liu on 2016/11/17.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import { DatePicker, Modal, Input, Button, Form, Select, Icon, message } from 'antd';
const FormItem = Form.Item;
const Option = Select.Option;
const confirm = Modal.confirm;

import moment from 'moment';

class DistributeIssueBox extends Component {
    constructor(props) {
        super(props);
        this.state = {
            analyzePersonId: undefined,
            priority: 2,
            dueTime: undefined,
        };
    }

    render() {
        const { lang, users, isEdit, style } = this.props;
        const { analyzePersonId, dueTime, priority } = this.state;
        const formItemLayout = {
            labelCol: { span: 3 },
            wrapperCol: { span: 21 },
        };
        const formItemLayoutNot = {
            wrapperCol: { span: 21, offset: 3 },
        };
        let analyzePersonName = null,
            analyzePersons = [];
        if (users && users.count()) {
            users.map((user) => {
                if (!isEdit && analyzePersonId == user.get('id')) {
                    analyzePersonName = user.get('account');
                }
                const item = {
                    id: user.get('id'),
                    name: user.get('account'),
                };
                analyzePersons.push(item);
            });
        }
        const loopSelect = (data) => {
            const optionHtml = [];
            if (!data) {
                return optionHtml;
            }
            data.forEach((item) => {
                optionHtml.push(
                    <Option key={item.id} value={item.id + ''}>
                        {item.name}
                    </Option>,
                );
            });
            return optionHtml;
        };
        let priorityTitle = lang.normal;
        switch (priority) {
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
        return (
            <div style={style}>
                <Form form={this.props.form} horizontal>
                    <FormItem {...formItemLayout} label={lang.completedAt}>
                        {isEdit ? (
                            <DatePicker
                                showTime
                                value={dueTime ? moment(dueTime, 'YYYY-MM-DD HH:mm:ss') : null}
                                format="YYYY-MM-DD HH:mm:ss"
                                onChange={this.handleSetCompleteTimeChange.bind(this)}
                            />
                        ) : (
                            dueTime
                        )}
                    </FormItem>
                    <FormItem {...formItemLayout} label={lang.priority}>
                        {isEdit ? (
                            <Select value={priority + ''} onChange={this.handleSelectSetPriorityChange.bind(this)}>
                                <Option key="low" value="1">
                                    {lang.low}
                                </Option>
                                <Option key="normal" value="2">
                                    {lang.normal}
                                </Option>
                                <Option key="high" value="4">
                                    {lang.high}
                                </Option>
                            </Select>
                        ) : (
                            priorityTitle
                        )}
                    </FormItem>
                    <FormItem {...formItemLayout} label={lang.analyzePerson} required>
                        {isEdit ? (
                            <Select
                                placeholder={lang.pleaseSelectAnalyzePerson}
                                value={analyzePersonId ? analyzePersonId + '' : analyzePersonId}
                                onChange={this.handleSelectAnalyzePersonIdChange.bind(this)}
                            >
                                {loopSelect(analyzePersons)}
                            </Select>
                        ) : (
                            analyzePersonName
                        )}
                    </FormItem>
                    {isEdit ? (
                        <FormItem {...formItemLayoutNot}>
                            <div className="v-toolbar">
                                <Button type="primary" onClick={this.handleSubmitDistributeIssueFormData.bind(this)}>
                                    {lang.submit}
                                </Button>
                                <Button onClick={this.handleSaveDistributeIssueFormDataDraft.bind(this)}>{lang.saveDraft}</Button>
                                <Button onClick={this.handleReturnDistributeIssueFormData.bind(this)}>{lang.return}</Button>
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

    componentDidMount() {
        this.isMountedFlag = true;
    }

    componentWillUnmount() {
        this.isMountedFlag = false;
    }

    componentWillReceiveProps(nextProps) {
        if (nextProps.formData != this.props.formData) {
            this.initPageSettingState(nextProps);
        }
    }

    initPageSettingState(nowProps) {
        const { formData } = nowProps;
        if (formData) {
            let dueTime = formData.dueTime || undefined;
            this.setState({
                analyzePersonId: formData.analyzePersonId || undefined,
                priority: formData.priority || 2,
                dueTime: dueTime,
            });
        }
    }

    handleSetCompleteTimeChange(date, string) {
        this.setState({
            dueTime: string || undefined,
        });
    }

    handleSelectSetPriorityChange(key) {
        this.setState({
            priority: key ? parseInt(key, 10) : key,
        });
    }

    handleSelectAnalyzePersonIdChange(selectedKey) {
        this.setState({
            analyzePersonId: selectedKey ? parseInt(selectedKey, 10) : selectedKey,
        });
    }

    handleReturnDistributeIssueFormData() {
        const { onReturn } = this.props;
        if (onReturn) {
            onReturn();
        }
    }

    handleSubmitDistributeIssueFormData() {
        const { onChange, lang } = this.props;
        const { analyzePersonId } = this.state;
        if (!analyzePersonId) {
            Modal.error({
                title: lang.analyzePersonNotNull,
            });
            return;
        }
        if (onChange) {
            const issue = this.trimRaiseIssue();
            const raiseIssue = Object.assign({}, issue, { raiseRejectReason: null });
            onChange(raiseIssue);
        }
    }

    handleSaveDistributeIssueFormDataDraft() {
        const { onSave } = this.props;
        if (onSave) {
            const issue = this.trimRaiseIssue();
            onSave(issue);
        }
    }

    trimRaiseIssue() {
        const { formData } = this.props;
        const { priority, dueTime, analyzePersonId } = this.state;
        let newData = { priority, dueTime, analyzePersonId };
        if (formData) {
            newData = Object.assign({}, formData, newData);
        }
        return newData;
    }
}

export default reduxUtility.connectComponent({
    component: DistributeIssueBox,
    stateProps: ['lang', 'users'],
    actionProps: [],
});
