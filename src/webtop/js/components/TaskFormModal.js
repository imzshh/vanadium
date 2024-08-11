/**
 * Created by benyue.liu on 2016/10/25.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';

import ModalControl from './ModalControl';
import { Modal, Input, Button, Form, DatePicker, Select, Icon, message } from 'antd';
const FormItem = Form.Item;
const Option = Select.Option;

import uuid from 'node-uuid';
import moment from 'moment';

class TaskFormModal extends Component {
    constructor(props) {
        super(props);
        this.state = {
            task: {},
        };
    }

    render() {
        const { lang, visible, users, disabled } = this.props;
        const { task } = this.state;
        const taskPlaceHolder = lang.method + '/' + lang.step + '/' + lang.impactOnProduction;
        const formItemLayout = {
            labelCol: { span: 5 },
            wrapperCol: { span: 17 },
        };
        const InputStyle = {
            maxHeight: '200px',
        };
        let footerBtn = (
            <div className="v-toolbar">
                <Button onClick={this.handleCancelModal.bind(this)}>{lang.cancel}</Button>
                <Button type="primary" onClick={this.handleSureTaskFormSet.bind(this)}>
                    {lang.ok}
                </Button>
            </div>
        );
        if (disabled) {
            footerBtn = '';
        }
        const dateFormat = 'YYYY-MM-DD HH:mm:ss';
        return (
            <ModalControl maskClosable={false} title={lang.task} visible={visible} onCancel={this.handleCancelModal.bind(this)} footer={footerBtn}>
                <div className="v-modal-body-padding">
                    <Form form={this.props.form} horizontal>
                        <FormItem {...formItemLayout} label={lang.task}>
                            <Input
                                value={task.title}
                                autosize={true}
                                disabled={disabled}
                                style={InputStyle}
                                placeholder={taskPlaceHolder}
                                type="textarea"
                                onChange={this.handleTaskDescriptionChange.bind(this)}
                            />
                        </FormItem>
                        <FormItem {...formItemLayout} label={lang.startTime}>
                            <DatePicker
                                showTime
                                value={task.startTime ? moment(task.startTime, dateFormat) : null}
                                disabled={disabled}
                                format={dateFormat}
                                onChange={this.handleStartTimeSelect.bind(this)}
                            />
                        </FormItem>
                        <FormItem {...formItemLayout} label={lang.endTime}>
                            <DatePicker
                                showTime
                                value={task.endTime ? moment(task.endTime, dateFormat) : null}
                                disabled={disabled}
                                format={dateFormat}
                                onChange={this.handleEndTimeSelect.bind(this)}
                            />
                        </FormItem>
                        <FormItem {...formItemLayout} label={lang.remarks}>
                            <Input
                                value={task.remarks}
                                autosize={true}
                                style={InputStyle}
                                disabled={disabled}
                                placeholder={lang.cooperatePersonOrInfluenceOfProductLine}
                                type="textarea"
                                onChange={this.handleRemarksDescriptionChange.bind(this)}
                            />
                        </FormItem>
                    </Form>
                </div>
            </ModalControl>
        );
    }

    componentWillMount() {
        const { data } = this.props;
        if (data) {
            this.initFormData(data);
        }
    }

    componentWillReceiveProps(nextProps) {
        const { data, visible } = nextProps;
        if (visible != this.props.visible && visible) {
            this.initFormData(data);
        }
    }

    initFormData(formData) {
        this.setState({
            task: formData || {},
        });
    }

    handleSureTaskFormSet() {
        const { onShowModal, onChange, lang } = this.props;
        const { task } = this.state;
        if (onChange) {
            const newTask = Object.assign({}, task);
            if (!task.id) {
                newTask.id = uuid.v1();
            }
            onChange(newTask);
        }
        if (onShowModal) {
            onShowModal(false);
        }
    }

    handleCancelModal() {
        const { onShowModal } = this.props;
        if (onShowModal) {
            onShowModal(false);
        }
    }

    handleTaskDescriptionChange(e) {
        this.initTaskData({ title: e.target.value });
    }

    handleRemarksDescriptionChange(e) {
        this.initTaskData({ remarks: e.target.value });
    }

    handleStartTimeSelect(date, string) {
        const { task } = this.state;
        if (task && task.endTime) {
            let endDate = new Date(task.endTime);
            if (date > endDate) {
                const { lang } = this.props;
                message.error(lang.startTimeNotGreaterThanEndTime);
                return;
            }
        }
        this.initTaskData({ startTime: string || undefined });
    }

    handleEndTimeSelect(date, string) {
        const { task } = this.state;
        if (task && task.startTime) {
            let startDate = new Date(task.startTime);
            if (date < startDate) {
                const { lang } = this.props;
                message.error(lang.endTimeNotLessThanStartTime);
                return;
            }
        }
        this.initTaskData({ endTime: string || undefined });
    }

    initTaskData(data) {
        const { task } = this.state;
        let newObj = {};
        if (task) {
            if (data) {
                newObj = Object.assign({}, task, data);
            }
        } else {
            if (data) {
                newObj = Object.assign({}, data);
            }
        }
        if (data) {
            this.setState({
                task: newObj,
            });
        }
    }
}

export default reduxUtility.connectComponent({
    component: TaskFormModal,
    stateProps: ['lang', 'users'],
    actionProps: [],
});
