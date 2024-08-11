/**
 * Created by benyue.liu on 2017/1/5.
 */
import React, { Component } from 'react';
import PropTypes from 'prop-types';
import * as reduxUtility from '../utilities/reduxUtility';
import { Form, Input, Button, Modal, Select, message } from 'antd';
const Option = Select.Option;
const confirm = Modal.confirm;

import * as modelApi from '../apis/modelApi';
import * as webtopUtility from '../utilities/webtopUtility';
import ClonePartModal from '../components/ClonePartModal';

class PartGroupInformationPage extends Component {
    constructor(props) {
        super(props);
        const { parts } = props;
        const { partId } = props.params;
        const part = parts && parts.find((item) => item.get('id') == partId);
        this.state = {
            code: part && part.get('code'),
            name: part && part.get('name'),
            plantId: (part && part.get('plantId')) || undefined,
            projectId: (part && part.get('projectId')) || undefined,
            convention: (part && part.get('convention')) || undefined,
            description: part && part.get('description'),
            clonePartModalVisible: false,
        };
    }

    render() {
        const { appState, plants, parts, lang } = this.props;
        const { name, code, plantId, projectId, description, convention, clonePartModalVisible } = this.state;

        const formItemLayout = {
            labelCol: { span: 8 },
            wrapperCol: { span: 16 },
        };

        const formItemLayoutNotLabel = {
            wrapperCol: { span: 16, offset: 8 },
        };

        const { partId } = this.props.params;
        const part = parts && parts.find((item) => item.get('id') == partId);

        const projectsInPlant = this.getProjectsInPlant(plantId);

        return (
            <div className="v-scroll-container">
                <div className="v-part-group-info">
                    <Form horizontal>
                        <Form.Item {...formItemLayout} label={lang.plant} required>
                            <Select onChange={this.handleSelectPlantChange.bind(this)} value={plantId} placeholder={lang.selectPlant}>
                                {plants &&
                                    plants.map((plant) => {
                                        return (
                                            <Option key={plant.get('id')} value={plant.get('id')}>
                                                {plant.get('name')}
                                            </Option>
                                        );
                                    })}
                            </Select>
                        </Form.Item>
                        <Form.Item {...formItemLayout} label={lang.project} required>
                            <Select onChange={this.handleSelectProjectChange.bind(this)} value={projectId} placeholder={lang.selectProject}>
                                {projectsInPlant &&
                                    projectsInPlant.map((project) => {
                                        return (
                                            <Option key={project.id} value={project.id}>
                                                {project.name}
                                            </Option>
                                        );
                                    })}
                            </Select>
                        </Form.Item>
                        <Form.Item {...formItemLayout} label={lang.NO} required>
                            <Input value={code} placeholder={lang.partCode} onChange={this.handlePartCodeChange.bind(this)} />
                        </Form.Item>
                        <Form.Item {...formItemLayout} label={lang.name} required>
                            <Input value={name} placeholder={lang.partName} onChange={this.handlePartNameChange.bind(this)} />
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
                        <Form.Item {...formItemLayout} label={lang.description}>
                            <Input value={description} type="textarea" placeholder={lang.description} onChange={this.handlePartDescriptionChange.bind(this)} />
                        </Form.Item>
                        <Form.Item {...formItemLayoutNotLabel}>
                            <Button onClick={this.handleSavePartGroupClick.bind(this)}>{lang.save}</Button>
                        </Form.Item>
                    </Form>
                    <div className="v-delete-part">
                        <Button onClick={this.handleClonePartClick.bind(this)}>{lang.clonePart}</Button>
                        <ClonePartModal
                            visible={clonePartModalVisible}
                            onCancel={() => this.setState({ clonePartModalVisible: false })}
                            sourcePartId={partId}
                        />
                    </div>
                    {webtopUtility.hasRightToPerformPlantAction(appState, plants, part, 'model', 'delete') ? (
                        <div className="v-delete-part">
                            <label className="v-delete-part-title">{lang.deletePart}</label>
                            <p>{lang.messageDeletePart}</p>
                            <Button onClick={this.handleDeletePartClick.bind(this)} style={{ color: 'red' }}>
                                {lang.delete}
                            </Button>
                        </div>
                    ) : null}
                </div>
            </div>
        );
    }

    componentDidMount() {
        this.isMountedFlag = true;
        const { parts, listPartsRequest } = this.props;
        if (!parts || !parts.count()) {
            listPartsRequest();
        }
    }

    componentWillReceiveProps(nextProps) {
        const { parts, params } = nextProps;
        const isUpdateForm = parts != this.props.parts || params.partId != this.props.params.partId;
        if (isUpdateForm) {
            const part = parts && parts.find((item) => item.get('id') == params.partId);
            part &&
                this.setState({
                    code: part.get('code'),
                    name: part.get('name'),
                    plantId: part.get('plantId') || undefined,
                    projectId: part.get('projectId') || undefined,
                    convention: part.get('convention'),
                    description: part.get('description'),
                });
        }
    }

    componentWillUnmount() {
        this.isMountedFlag = false;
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

    handlePartDescriptionChange(e) {
        this.setState({
            description: e.target.value,
        });
    }

    handleSelectPlantChange(value) {
        this.setState({
            plantId: value,
        });
    }

    getProjectsInPlant(plantId) {
        const { projects } = this.props;
        const projectsInPlant = [];
        projects &&
            projects.forEach((project) => {
                if (project.get('plantId') == plantId) {
                    projectsInPlant.push({
                        id: project.get('id'),
                        name: project.get('name'),
                    });
                }
            });
        return projectsInPlant;
    }

    handleSelectProjectChange(value) {
        this.setState({
            projectId: value,
        });
    }

    handleSelectConventionChange(value) {
        this.setState({
            convention: value,
        });
    }

    handleDeletePartClick() {
        const { lang, listPartsRequest, setError } = this.props;
        const { partId } = this.props.params;
        confirm({
            title: lang.confirmDeletePart,
            onOk: () => {
                modelApi
                    .deleteModel(partId)
                    .then(({ response, body }) => {
                        if (this.isMountedFlag) {
                            message.success(lang.deletedSuccessfully);
                        }
                    })
                    .then(() => {
                        listPartsRequest((err) => {
                            if (err) {
                                setError(err);
                                return;
                            }
                            this.context.router.push('/parts');
                        });
                    })
                    .catch((err) => {
                        if (this.isMountedFlag) {
                            setError(err);
                        }
                    });
            },
            onCancel() {},
        });
    }

    handleClonePartClick() {
        this.setState({ clonePartModalVisible: true });
    }

    handleSavePartGroupClick() {
        this.updatePart();
    }

    updatePart() {
        const { params, setError, lang, listPartsRequest } = this.props;
        const { name, code, plantId, projectId, description, convention } = this.state;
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
            modelId: params.partId,
            model: {
                code: code,
                name: name,
                plantId: plantId,
                projectId: projectId,
                description: description,
                convention,
            },
        };
        modelApi
            .editModel(options)
            .then(() => {
                if (this.isMountedFlag) {
                    message.success(lang.editSuccessfully);
                }
            })
            .then(() => {
                listPartsRequest();
            })
            .catch((err) => {
                if (this.isMountedFlag) {
                    setError(err);
                }
            });
    }
}

PartGroupInformationPage.contextTypes = {
    router: PropTypes.object.isRequired,
};

export default reduxUtility.connectComponent({
    component: PartGroupInformationPage,
    stateProps: ['appState', 'lang', 'plants', 'projects', 'parts'],
    actionProps: ['setError', 'listPartsRequest'],
});
