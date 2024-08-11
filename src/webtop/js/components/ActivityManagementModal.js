/**
 * Created by benyue.liu on 2016/5/24.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import { Button, DatePicker, message, Modal } from 'antd';
import * as activityApi from '../apis/activityApi';
import ActivityTargetsFormControl from '../components/ActivityTargetsFormControl';
import ModalControl from '../components/ModalControl';
import VForm from '../components/VForm';
import moment from 'moment';

class ActivityManagementModal extends Component {
    constructor(props) {
        super(props);
        this.state = {
            isLoading: false,
        };
    }

    render() {
        const { lang, activity, partId, visible } = this.props;
        const { isLoading } = this.state;
        const { occurredAt } = activity || {};
        const occurredAtValue = occurredAt ? moment(occurredAt, 'YYYY-MM-DD HH:mm:ss') : null;
        let formData = { occurredAt: occurredAtValue };
        let formTitle = lang.addActivity;
        if (activity) {
            formData = Object.assign({}, activity, { occurredAt: occurredAtValue });
            activity.key && (formTitle = lang.editActivity);
        }

        const items = [
            {
                id: 'title',
                label: lang.title,
            },
            {
                id: 'occurredAt',
                label: lang.time,
                controlType: DatePicker,
                controlPropsMapper: (controlProps, data) => {
                    controlProps.format = 'YYYY-MM-DD HH:mm:ss';
                    controlProps.showTime = true;
                    controlProps.style = { width: '100%' };
                    return controlProps;
                },
            },
            {
                id: 'nextCycleCode',
                label: lang.nextSampleCode,
            },
            {
                id: 'targets',
                label: lang.relevantPoints,
                controlType: ActivityTargetsFormControl,
                valuePropName: 'targets',
                trigger: 'onTargetsChange',
                controlPropsMapper: (controlProps, data) => {
                    controlProps.modelId = partId;
                    return controlProps;
                },
            },
            {
                id: 'content',
                label: lang.content,
            },
        ];

        let actions = [
            <Button type="primary" htmlType="submit" key="save" loading={isLoading} disabled={isLoading}>
                {lang.save}
            </Button>,
        ];

        return (
            <ModalControl maskClosable={false} title={formTitle} visible={visible} footer={null} onCancel={this.handleCancelModal.bind(this)}>
                <div className="v-form-container-sm">
                    <div className="v-modal-body-padding">
                        <VForm items={items} actions={actions} data={formData} onSubmitData={this.handleSave.bind(this)} />
                    </div>
                </div>
            </ModalControl>
        );
    }

    componentDidMount() {
        this.isMountedFormFlag = true;
    }

    shouldComponentUpdate(nextProps, nextState) {
        return nextProps.visible != this.props.visible || nextState.isLoading != this.state.isLoading;
    }

    componentWillUnmount() {
        this.isMountedFormFlag = false;
    }

    handleCancelModal() {
        const { onCancel } = this.props;
        onCancel && onCancel();
    }

    handleSave(values) {
        const { lang, activity, partId } = this.props;

        if (!partId || !values.occurredAt) {
            !values.occurredAt && message.error(lang.pleaseSelectTime);
            return;
        }

        let targets = values.targets;
        if (targets) {
            const targetIndex = targets.findIndex((target) => target.type == 'Model');
            targetIndex == -1 &&
                targets.push({
                    type: 'Model',
                    id: partId,
                });
        } else {
            targets = [
                {
                    type: 'Model',
                    id: partId,
                },
            ];
        }

        const options = {
            modelId: partId,
            activity: {
                title: values.title || '',
                occurredAt: values.occurredAt ? values.occurredAt.format('YYYY-MM-DD HH:mm:ss') : '',
                targets: targets,
                detail: {
                    content: values.content || '',
                    nextCycleCode: values.nextCycleCode || '',
                },
            },
        };
        if (activity && activity.key) {
            options.activityId = activity.key;
            options.activity.id = activity.key;
            this.setState(
                {
                    isLoading: true,
                },
                () => {
                    this.handleEditActivity(options);
                },
            );
        } else {
            this.setState(
                {
                    isLoading: true,
                },
                () => {
                    this.handleAddActivity(options);
                },
            );
        }
    }

    handleAddActivity(options) {
        const { lang, onCancel, onSure, setError } = this.props;
        activityApi
            .addActivity(options)
            .then(({ response, body }) => {
                if (this.isMountedFormFlag) {
                    this.setState({
                        isLoading: false,
                    });
                    message.success(lang.addSuccessfully);
                    onCancel && onCancel();
                }
            })
            .then(() => {
                if (this.isMountedFormFlag) {
                    onSure && onSure();
                }
            })
            .catch((err) => {
                if (this.isMountedFormFlag) {
                    this.setState({
                        isLoading: false,
                    });
                    setError(err);
                }
            });
    }

    handleEditActivity(options) {
        const { lang, onCancel, onSure, setError } = this.props;
        activityApi
            .editActivity(options)
            .then(({ response, body }) => {
                if (this.isMountedFormFlag) {
                    this.setState({
                        isLoading: false,
                    });
                    message.success(lang.editSuccessfully);
                    onCancel && onCancel();
                }
            })
            .then(() => {
                if (this.isMountedFormFlag) {
                    onSure && onSure();
                }
            })
            .catch((err) => {
                if (this.isMountedFormFlag) {
                    this.setState({
                        isLoading: false,
                    });
                    setError(err);
                }
            });
    }
}

export default reduxUtility.connectComponent({
    component: ActivityManagementModal,
    stateProps: ['lang', 'parts'],
    actionProps: ['setError', 'getModelDetailRequest'],
});
