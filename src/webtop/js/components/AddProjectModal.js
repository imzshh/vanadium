import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';

import ModalControl from './ModalControl';
import { Button, Menu, message, Modal, Form, Input, Select, Table } from 'antd';
const FormItem = Form.Item;
const MenuItem = Menu.Item;
const confirm = Modal.confirm;
const Option = Select.Option;

class AddProjectModal extends Component {
    constructor(props) {
        super(props);
        const { projects, projectId } = props;
        const project = projects && projects.find((item) => item.get('id') == projectId);
        const detail = project && project.get('detail');
        const extraAttributes = detail && detail.get('extraAttributes');
        this.state = {
            plantId: (project && project.get('plantId')) || '',
            projectName: (project && project.get('name')) || '',
            projectCode: (project && project.get('code')) || '',
            projectState: (project && project.get('state')) || 1,
            projectDescription: (project && project.get('description')) || '',
            pdfReportsLocation: (extraAttributes && extraAttributes.get('pdfReportsLocation')) || '',
            ilReportsLocation: (extraAttributes && extraAttributes.get('ilReportsLocation')) || '',
        };
    }

    render() {
        const { lang, visible, loading = false, plants } = this.props;
        const { plantId, projectName, projectCode, projectState, projectDescription, pdfReportsLocation, ilReportsLocation } = this.state;

        const formItemLayout = {
            labelCol: { span: 8 },
            wrapperCol: { span: 16 },
        };
        const btnLayout = {
            wrapperCol: { span: 16, offset: 8 },
        };

        const projectStates = [
            {
                label: lang.lblProduction,
                value: 1,
            },
            {
                label: lang.lblTest,
                value: 2,
            },
            {
                label: lang.lblSuspend,
                value: 3,
            },
        ];

        return (
            <ModalControl title={lang.project} visible={visible} footer={null} onCancel={this.handleCancelProjectModal.bind(this)}>
                <div className="v-form-container-sm" style={{ padding: '10px 0' }}>
                    <Form>
                        <FormItem {...formItemLayout} label={lang.plant} required>
                            <Select value={plantId} onChange={this.handleListenPlantIdChange.bind(this)}>
                                {plants &&
                                    plants.map((plant) => {
                                        return (
                                            <Option key={plant.get('id')} value={plant.get('id')}>
                                                {plant.get('name')}
                                            </Option>
                                        );
                                    })}
                            </Select>
                        </FormItem>
                        <FormItem {...formItemLayout} label={lang.name} required>
                            <Input value={projectName} onChange={this.handleListenNameChange.bind(this)} />
                        </FormItem>
                        <FormItem {...formItemLayout} label={lang.NO} required>
                            <Input value={projectCode} onChange={this.handleListenCodeChange.bind(this)} />
                        </FormItem>
                        <FormItem {...formItemLayout} label={lang.state}>
                            <Select value={projectState} onChange={this.handleListenStateChange.bind(this)}>
                                {projectStates &&
                                    projectStates.map((state) => {
                                        return (
                                            <Option key={state.value} value={state.value}>
                                                {state.label}
                                            </Option>
                                        );
                                    })}
                            </Select>
                        </FormItem>
                        <FormItem {...formItemLayout} label={lang.description}>
                            <Input type="textarea" value={projectDescription} onChange={this.handleListenDescriptionChange.bind(this)} />
                        </FormItem>
                        <FormItem {...formItemLayout} label={lang.pdfReportsLocation}>
                            <Input value={pdfReportsLocation} onChange={this.handleListenPDFReportsLocationChange.bind(this)} />
                        </FormItem>
                        <FormItem {...formItemLayout} label={lang.ilReportsLocation}>
                            <Input value={ilReportsLocation} onChange={this.handleListenILReportsLocationChange.bind(this)} />
                        </FormItem>
                        <FormItem {...btnLayout}>
                            <Button type="primary" loading={loading} disabled={loading} onClick={this.handleOkProjectSetting.bind(this)}>
                                {lang.save}
                            </Button>
                        </FormItem>
                    </Form>
                </div>
            </ModalControl>
        );
    }

    componentWillReceiveProps(nextProps) {
        const { projects, projectId } = nextProps;
        if (this.props.projectId != projectId) {
            const project = projects && projects.find((item) => item.get('id') == projectId);
            const detail = project && project.get('detail');
            const extraAttributes = detail && detail.get('extraAttributes');
            this.setState({
                projectCode: (project && project.get('code')) || '',
                projectName: (project && project.get('name')) || '',
                projectState: (project && project.get('state')) || 1,
                projectDescription: (project && project.get('description')) || '',
                plantId: project.get('plantId') || '',
                pdfReportsLocation: (extraAttributes && extraAttributes.get('pdfReportsLocation')) || '',
                ilReportsLocation: (extraAttributes && extraAttributes.get('ilReportsLocation')) || '',
            });
        }
    }

    handleListenPlantIdChange(value) {
        this.setState({
            plantId: value,
        });
    }

    handleListenNameChange(e) {
        this.setState({
            projectName: e.target.value,
        });
    }

    handleListenCodeChange(e) {
        this.setState({
            projectCode: e.target.value,
        });
    }

    handleListenStateChange(value) {
        this.setState({
            projectState: value,
        });
    }

    handleListenDescriptionChange(e) {
        this.setState({
            projectDescription: e.target.value,
        });
    }

    handleListenPDFReportsLocationChange(e) {
        this.setState({
            pdfReportsLocation: e.target.value,
        });
    }

    handleListenILReportsLocationChange(e) {
        this.setState({
            ilReportsLocation: e.target.value,
        });
    }

    handleOkProjectSetting() {
        const { onSure } = this.props;
        const { plantId, projectCode, projectName, projectState, projectDescription, pdfReportsLocation, ilReportsLocation } = this.state;
        if (!plantId) {
            message.error(lang.noSelectedPlant);
            return;
        }
        if (!projectName) {
            message.error(lang.nameNotNull);
            return;
        }
        onSure && onSure({ plantId, projectCode, projectName, projectState, projectDescription, pdfReportsLocation, ilReportsLocation });
    }

    handleCancelProjectModal() {
        const { onCancel } = this.props;
        onCancel && onCancel();
    }
}

export default reduxUtility.connectComponent({
    component: AddProjectModal,
    stateProps: ['lang', 'plants', 'projects'],
    actionProps: [],
});
