import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';

import ModalControl from './ModalControl';
import { Modal, Button, Form, Select, Input, message, Checkbox } from 'antd';
const Option = Select.Option;

import * as modelApi from '../apis/modelApi';

class ClonePartModal extends Component {
    constructor(props) {
        super(props);
        this.state = {
            code: null,
            name: null,
            convention: 'SMPV',
            plantId: null,
            projectId: null,
            cloneDimensions: true,
            cloneReports: true,
            isLoading: false,
        };
    }

    render() {
        const { lang, visible, projects, plants } = this.props;
        const { name, code, convention, plantId, projectId, cloneDimensions, cloneReports, isLoading } = this.state;

        const formItemLayout = {
            labelCol: { span: 12 },
            wrapperCol: { span: 12 },
        };

        const formBtnLayout = {
            wrapperCol: { span: 12, offset: 12 },
        };

        const projectOptions = [];
        projects &&
            projects.forEach((project) => {
                if (project.get('plantId') == plantId) {
                    projectOptions.push({
                        id: project.get('id'),
                        name: project.get('name'),
                    });
                }
            });

        return (
            <ModalControl maskClosable={false} title={lang.clonePart} visible={visible} footer={null} onCancel={this.handleCancelPartModal.bind(this)}>
                <Form horizontal style={{ padding: '20px' }}>
                    <Form.Item {...formItemLayout} label={lang.plant} required>
                        <Select value={plantId} style={{ width: '100%' }} onChange={this.handleSelectPlantChange.bind(this)}>
                            {plants &&
                                plants.map((plant) => {
                                    const id = plant.get('id');
                                    return (
                                        <Option key={id} value={id}>
                                            {plant.get('name')}
                                        </Option>
                                    );
                                })}
                        </Select>
                    </Form.Item>
                    <Form.Item {...formItemLayout} label={lang.project} required>
                        <Select value={projectId} style={{ width: '100%' }} onChange={this.handleSelectProjectChange.bind(this)}>
                            {projectOptions &&
                                projectOptions.map((project) => {
                                    return (
                                        <Option key={project.id} value={project.id}>
                                            {project.name}
                                        </Option>
                                    );
                                })}
                        </Select>
                    </Form.Item>
                    <Form.Item {...formItemLayout} label={lang.NO} required>
                        <Input value={code} onChange={this.handlePartCodeChange.bind(this)} />
                    </Form.Item>
                    <Form.Item {...formItemLayout} label={lang.name} required>
                        <Input value={name} onChange={this.handlePartNameChange.bind(this)} />
                    </Form.Item>
                    <Form.Item {...formItemLayout} label={lang.conventionOfDimensionNames} required>
                        <Select onChange={this.handleSelectConventionChange.bind(this)} value={convention}>
                            <Option key="SMPV" value="SMPV">
                                SMPV
                            </Option>
                            <Option key="SMCV" value="SMCV">
                                SMCV
                            </Option>
                        </Select>
                    </Form.Item>
                    <Form.Item {...formItemLayout} label={lang.cloneDimensions} required>
                        <Checkbox checked={cloneDimensions} onChange={this.handleCloneDimensionsChange.bind(this)} />
                    </Form.Item>
                    <Form.Item {...formItemLayout} label={lang.cloneReports} required>
                        <Checkbox checked={cloneReports} onChange={this.handleCloneReportsChange.bind(this)} />
                    </Form.Item>
                    <Form.Item {...formBtnLayout}>
                        <div className="v-toolbar">
                            <Button type="primary" onClick={this.handleSurePartSetting.bind(this)} loading={isLoading} disabled={isLoading}>
                                {lang.ok}
                            </Button>
                            <Button onClick={this.handleCancelPartModal.bind(this)}>{lang.cancel}</Button>
                        </div>
                    </Form.Item>
                </Form>
            </ModalControl>
        );
    }

    componentDidMount() {
        this.isMountedFlag = true;
    }

    componentWillUnmount() {
        this.isMountedFlag = false;
    }

    handleSelectPlantChange(value) {
        this.setState({
            plantId: value,
            projectId: null,
        });
    }

    handleSelectProjectChange(value) {
        this.setState({
            projectId: value,
        });
    }

    handlePartCodeChange(e) {
        this.setState({
            code: e.target.value,
        });
    }

    handlePartNameChange(e) {
        this.setState({
            name: e.target.value,
        });
    }

    handleSelectConventionChange(value) {
        this.setState({
            convention: value,
        });
    }

    handleCloneDimensionsChange(e) {
        this.setState({
            cloneDimensions: e.target.checked,
        });
    }

    handleCloneReportsChange(e) {
        this.setState({
            cloneReports: e.target.checked,
        });
    }

    handleCancelPartModal() {
        const { onCancel } = this.props;
        onCancel && onCancel();
    }

    handleSurePartSetting() {
        const { lang, sourcePartId } = this.props;
        const { name, code, convention, plantId, projectId, cloneDimensions, cloneReports } = this.state;
        if (!plantId) {
            message.error(lang.noSelectedPlant);
            return;
        }
        if (!projectId) {
            message.error(lang.noSelectedProject);
            return;
        }
        if (!code) {
            message.error(lang.codeNotNull);
            return;
        }
        if (!name) {
            message.error(lang.nameNotNull);
            return;
        }
        const options = {
            category: 'Part',
            code: code,
            name: name,
            convention: convention,
            plantId: plantId,
            projectId: projectId,
            sourceModelId: sourcePartId,
            cloneDimensions: cloneDimensions,
            cloneReports: cloneReports,
        };
        this.setState(
            {
                isLoading: true,
            },
            () => {
                this.clonePartRequest(options);
            },
        );
    }

    clonePartRequest(options) {
        const { lang, onCancel, setError, listPartsRequest } = this.props;
        modelApi
            .cloneModel(options)
            .then(({ response, body }) => {
                if (this.isMountedFlag) {
                    this.setState({
                        isLoading: false,
                    });

                    message.success(lang.addSuccessfully);
                    onCancel && onCancel();
                }
            })
            .then(() => {
                listPartsRequest();
            })
            .catch((err) => {
                if (this.isMountedFlag) {
                    this.setState({
                        isLoading: false,
                    });
                    setError(err);
                }
            });
    }
}

export default reduxUtility.connectComponent({
    component: ClonePartModal,
    stateProps: ['lang', 'projects', 'plants'],
    actionProps: ['setError', 'listPartsRequest'],
});
