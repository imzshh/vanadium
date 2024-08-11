/**
 * Created by benyue.liu on 2016/10/25.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import { Modal, Menu, Input, Button, Form, DatePicker, Checkbox, Select, Table, Switch, Tooltip, Icon, message } from 'antd';
const FormItem = Form.Item;
const Option = Select.Option;
const confirm = Modal.confirm;

import TaskFormModal from './TaskFormModal';

class SolveIssueBox extends Component {
    constructor(props) {
        super(props);
        this.state = {
            solveTasks: [],
            verifyPersonId: undefined,
            solvePersonId: undefined,
            taskId: null,
            implementers: [],
            taskModalVisible: false,
            isDisabledTaskModal: false,
            executorId: undefined,
        };
    }

    render() {
        const { lang, style, users, isEdit } = this.props;
        const { verifyPersonId, taskId, solveTasks, taskModalVisible, isDisabledTaskModal } = this.state;
        const formItemLayout = {
            labelCol: { span: 3 },
            wrapperCol: { span: 21 },
        };
        const formItemLayoutNotLabel = {
            wrapperCol: { span: 21, offset: 3 },
        };
        const tableStyle = {
            maxHeight: 200,
        };
        const spanStyle = {
            color: '#2db7f5',
            cursor: 'pointer',
        };
        const loopSelect = (data) => {
            const optionHtml = [];
            if (!data) {
                return optionHtml;
            }
            data.map((item) => {
                optionHtml.push(
                    <Option key={item.id} value={item.id + ''}>
                        {item.name}
                    </Option>,
                );
            });
            return optionHtml;
        };
        const taskColumns = [
            {
                render: (item, data, index) => {
                    return isEdit ? (
                        <Checkbox
                            checked={data.state || false}
                            onChange={(e) => {
                                this.handleCompleteStatusChange(e, data);
                            }}
                        />
                    ) : (
                        <span></span>
                    );
                },
                width: isEdit ? 30 : 1,
            },
            {
                title: lang.task,
                dataIndex: 'title',
                render: (item, data, index) => {
                    let options = {
                        style: {
                            width: 50,
                            marginRight: -20,
                        },
                    };
                    if (!isEdit) {
                        spanStyle.width = 100;
                        spanStyle.marginRight = -20;
                        options = {
                            style: spanStyle,
                            onClick: this.handleViewTaskClick.bind(this, data),
                        };
                    }
                    return (
                        <span className="v-text-overflow" {...options}>
                            {data.title}
                        </span>
                    );
                },
                width: isEdit ? 50 : 100,
            },
            {
                title: lang.remarks,
                dataIndex: 'remarks',
                render: (item, data, index) => {
                    return (
                        <span className="v-text-overflow" style={{ width: isEdit ? 50 : 80, marginRight: -20 }}>
                            {data.remarks}
                        </span>
                    );
                },
                width: isEdit ? 50 : 80,
            },
            {
                title: lang.startTime,
                dataIndex: 'startTime',
                width: 100,
            },
            {
                title: lang.endTime,
                dataIndex: 'endTime',
                width: 100,
            },
            {
                title: lang.implementPerson,
                dataIndex: 'executorName',
                render: (item, data, index) => {
                    return (
                        <span className="v-text-overflow" style={{ width: isEdit ? 40 : 60, marginRight: -14 }}>
                            {data.executorName}
                        </span>
                    );
                },
                width: isEdit ? 40 : 60,
            },
            {
                width: isEdit ? 60 : 1,
                render: (item, data, index) => {
                    return isEdit ? (
                        <span style={{ width: 60 }}>
                            <span style={spanStyle} onClick={this.handleDeleteTaskClick.bind(this, data)}>
                                {lang.delete}
                            </span>
                            <span className="ant-divider" />
                            <span style={spanStyle} onClick={this.handleEditTaskClick.bind(this, data)}>
                                {lang.edit}
                            </span>
                        </span>
                    ) : (
                        <span></span>
                    );
                },
            },
        ];
        let task = {};
        const taskDataSource = [];
        if (solveTasks && solveTasks.length) {
            solveTasks.forEach((item) => {
                if (taskId == item.id) {
                    task = item;
                }
                const value = item.taskValue;
                const executorName = this.getUserNameById(item.executorId);
                const taskObj = {
                    executorName: executorName,
                    key: item.id,
                    name: value && value.length > 20 ? value.substring(0, 21) : value,
                };
                taskDataSource.push(Object.assign({}, item, taskObj));
            });
        }
        const verifyPersons = [];
        let verifyPersonName = '';
        if (users && users.count()) {
            users.map((user) => {
                if (!isEdit && verifyPersonId == user.get('id')) {
                    verifyPersonName = user.get('account');
                }
                const item = {
                    id: user.get('id'),
                    name: user.get('account'),
                };
                verifyPersons.push(item);
            });
        }
        let tableParams = {
            columns: taskColumns,
            dataSource: [],
        };
        if (taskDataSource && taskDataSource.length) {
            const scrollHeight = 35 * taskDataSource.length > 200 ? 200 : 35 * taskDataSource.length;
            tableParams = {
                columns: taskColumns,
                dataSource: taskDataSource,
                scroll: { x: true, y: scrollHeight },
                bodyStyle: tableStyle,
            };
        }
        return (
            <div style={style}>
                <TaskFormModal
                    data={task}
                    disabled={isDisabledTaskModal}
                    visible={taskModalVisible}
                    onShowModal={this.handleShowOrHideTaskFormModal.bind(this)}
                    onChange={this.handleTaskMesSetChange.bind(this)}
                />
                <Form form={this.props.form} horizontal>
                    <FormItem {...formItemLayout} label={lang.plan}>
                        {solveTasks && solveTasks.length ? (
                            <div className="v-process-table-td">
                                <Table {...tableParams} pagination={false} size="middle" />
                            </div>
                        ) : (
                            ''
                        )}
                        {isEdit ? (
                            <div>
                                <Button onClick={this.handleAddTaskClick.bind(this)} style={{ fontSize: 12 }}>
                                    <Icon type="plus" />
                                    {lang.task}
                                </Button>
                            </div>
                        ) : (
                            ''
                        )}
                    </FormItem>
                    <FormItem {...formItemLayout} label={lang.verifyPerson} required>
                        {isEdit ? (
                            <Select
                                required
                                placeholder={lang.pleaseSelectVerifyPerson}
                                value={verifyPersonId ? verifyPersonId + '' : verifyPersonId}
                                onChange={this.handleSelectVerifyPersonIdChange.bind(this)}
                            >
                                {loopSelect(verifyPersons)}
                            </Select>
                        ) : (
                            <div>{verifyPersonName}</div>
                        )}
                    </FormItem>
                    {isEdit ? (
                        <FormItem {...formItemLayoutNotLabel}>
                            <div className="v-toolbar">
                                <Button type="primary" onClick={this.handleSubmitSolveIssueFormData.bind(this)}>
                                    {lang.submit}
                                </Button>
                                <Button onClick={this.handleSaveSolveIssueFormDataDraft.bind(this)}>{lang.saveDraft}</Button>
                                <Button onClick={this.handleReturnSolveIssue.bind(this)}>{lang.return}</Button>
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
                verifyPersonId: formData.verifyPersonId,
                solvePersonId: formData.solvePersonId,
                solveTasks: formData.solveTasks || [],
            });
        }
    }

    getUserNameById(executorId) {
        const { users } = this.props;
        let executorName = '';
        if (users && users.count()) {
            users.map((user) => {
                if (executorId == user.get('id')) {
                    executorName = user.get('account');
                }
            });
        }
        return executorName;
    }

    handleReturnSolveIssue() {
        const { onReturn } = this.props;
        if (onReturn) {
            onReturn();
        }
    }

    handleDeleteTaskClick(data) {
        const { lang } = this.props;
        confirm({
            title: lang.sureDeleteSelectedTask,
            onOk: () => {
                const { solveTasks } = this.state;
                let newList = [];
                if (solveTasks && solveTasks.length) {
                    newList = [].concat(solveTasks);
                    solveTasks.forEach((item, index) => {
                        if (data.id == item.id) {
                            newList.splice(index, 1);
                        }
                    });
                }
                this.setState({
                    taskId: null,
                    solveTasks: newList,
                });
            },
            onCancel() {},
        });
    }

    handleEditTaskClick(data) {
        this.setState({
            taskId: data.key,
            isDisabledTaskModal: false,
            taskModalVisible: true,
        });
    }

    handleViewTaskClick(data) {
        this.setState({
            taskId: data.key,
            isDisabledTaskModal: true,
            taskModalVisible: true,
        });
    }

    handleAddTaskClick() {
        this.setState({
            taskId: null,
            isDisabledTaskModal: false,
            taskModalVisible: true,
        });
    }

    handleShowOrHideTaskFormModal(visible) {
        this.setState({
            taskModalVisible: visible,
        });
    }

    handleTaskMesSetChange(data) {
        const { solveTasks, solvePersonId } = this.state;
        if (solvePersonId) {
            data.executorId = solvePersonId;
        }
        let newList = [];
        if (solveTasks && solveTasks.length) {
            newList = [].concat(solveTasks);
            const taskIndex = newList.findIndex((task) => data.id == task.id);
            if (taskIndex != -1) {
                newList[taskIndex] = data;
            } else {
                newList.push(data);
            }
        } else {
            newList.push(data);
        }
        this.setState({
            solveTasks: newList,
        });
    }

    handleSelectVerifyPersonIdChange(value) {
        this.setState({
            verifyPersonId: value ? parseInt(value, 10) : value,
        });
    }

    handleCompleteStatusChange(e, data) {
        const { solveTasks } = this.state;
        if (solveTasks && solveTasks.length) {
            const newList = [].concat(solveTasks);
            solveTasks.forEach((item, index) => {
                if (item.id == data.id) {
                    newList[index].state = e.target.checked;
                }
            });
            this.setState({
                solveTasks: newList,
            });
        }
    }

    handleSubmitSolveIssueFormData() {
        const { onChange, lang } = this.props;
        const { verifyPersonId, solveTasks } = this.state;
        if (!verifyPersonId) {
            Modal.error({
                title: lang.verifyPersonNotNull,
            });
            return;
        }
        const isFinishedAllTask = this.isFinishedTasks();
        if (!isFinishedAllTask) {
            Modal.error({
                title: lang.noFinishedAllTask,
            });
            return;
        }
        if (onChange) {
            const issue = this.trimSolveIssue();
            const solveIssue = Object.assign({}, issue, { solveRejectReason: null });
            onChange(solveIssue);
        }
    }

    handleSaveSolveIssueFormDataDraft() {
        const { onSave } = this.props;
        if (onSave) {
            const issue = this.trimSolveIssue();
            onSave(issue);
        }
    }

    trimSolveIssue() {
        const { formData } = this.props;
        const { verifyPersonId, solveTasks } = this.state;
        let newData = { verifyPersonId, solveTasks };
        if (formData) {
            newData = Object.assign({}, formData, newData);
        }
        return newData;
    }

    isFinishedTasks() {
        let isFinished = true;
        const { solveTasks } = this.state;
        if (solveTasks && solveTasks.length) {
            solveTasks.forEach((task) => {
                if (!task.state) {
                    isFinished = false;
                }
            });
        }
        return isFinished;
    }
}

export default reduxUtility.connectComponent({
    component: SolveIssueBox,
    stateProps: ['lang', 'users'],
    actionProps: [],
});
