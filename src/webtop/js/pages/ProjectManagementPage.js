/**
 * Created by benyue.liu on 2017/7/20.
 */
import React, { Component } from 'react';
import PropTypes from 'prop-types';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtopUtility from '../utilities/webtopUtility';

import AddProjectModal from '../components/AddProjectModal';
import LoadingControl from 'LoadingControl';
import { Button, message, Modal, Form, Table, Select } from 'antd';
const FormItem = Form.Item;
const confirm = Modal.confirm;

import * as projectApi from '../apis/projectApi';

class ProjectManagementPage extends Component {
    constructor(props) {
        super(props);
        this.state = {
            projectId: '',
            modalStatus: 'create',
            isSubmitting: false,
            isDeleting: false,
            isProjectsLoading: false,
            projectModalVisible: false,
            AddProjectModal: Form.create()(AddProjectModal),
        };
    }

    render() {
        const { lang, projects, plants, appState } = this.props;
        const { isSubmitting, isDeleting, isProjectsLoading, projectModalVisible, projectId, AddProjectModal, modalStatus, selectedPlantId } = this.state;

        const projectColumns = [
            {
                title: lang.plant,
                dataIndex: 'plant',
            },
            {
                title: lang.NO,
                dataIndex: 'code',
            },
            {
                title: lang.name,
                dataIndex: 'name',
            },
            {
                title: lang.pdfReportsLocation,
                dataIndex: 'pdfReportsLocation',
            },
            {
                title: lang.ilReportsLocation,
                dataIndex: 'ilReportsLocation',
            },
            {
                title: lang.state,
                dataIndex: 'state',
            },
        ];

        const projectStates = {
            1: lang.lblProduction,
            2: lang.lblTest,
            3: lang.lblSuspend,
        };

        const projectDataSource = [];
        projects &&
            projects.forEach((item) => {
                const detail = item.get('detail');
                const extraAttributes = detail && detail.get('extraAttributes');

                const projectPlantId = item.get('plantId');
                if (selectedPlantId && projectPlantId != selectedPlantId) {
                    return;
                }

                const plant = plants && plants.find((el) => el.get('id') == item.get('plantId'));
                projectDataSource.push({
                    key: item.get('id'),
                    name: item.get('name'),
                    code: item.get('code'),
                    state: projectStates[item.get('state')],
                    plant: plant && plant.get('name'),
                    pdfReportsLocation: extraAttributes && extraAttributes.get('pdfReportsLocation'),
                    ilReportsLocation: extraAttributes && extraAttributes.get('ilReportsLocation'),
                });
            });

        const formItemLayout = {
            labelCol: { span: 8 },
            wrapperCol: { span: 12 },
        };

        const hasRight = webtopUtility.hasRightToPerformSystemAction(appState, 'project', 'manage');
        if (!hasRight) {
            return <div>No permission.</div>;
        }

        return (
            <div>
                <div className="v-management-tools">
                    <Button type="primary" onClick={this.handleAddProject.bind(this)}>
                        {lang.add}
                    </Button>
                    <Button onClick={this.handleUpdateProject.bind(this)}>{lang.edit}</Button>
                    <Button loading={isDeleting} disabled={isDeleting} onClick={this.handleDeleteProject.bind(this)}>
                        {lang.delete}
                    </Button>
                    <AddProjectModal
                        visible={projectModalVisible}
                        loading={isSubmitting}
                        projectId={modalStatus == 'update' ? projectId : ''}
                        onSure={this.handleSureSaveProject.bind(this)}
                        onCancel={this.handleCancelProjectModal.bind(this)}
                    />
                    <Select
                        allowClear
                        style={{ width: '200px' }}
                        placeholder={lang.filterProjectByPlant}
                        value={selectedPlantId}
                        onChange={this.handleSelectedPlantChange.bind(this)}
                    >
                        {plants
                            ? plants.map((plant) => {
                                  let value = plant.get('id') + '';
                                  return (
                                      <Option key={value} value={value}>
                                          {plant.get('name')}
                                      </Option>
                                  );
                              })
                            : []}
                    </Select>
                </div>
                <div className="v-management-table">
                    {isProjectsLoading ? (
                        <LoadingControl isLoading={isProjectsLoading} style={{ height: 300 }} />
                    ) : !projectDataSource.length ? (
                        <div className="v-no-data-prompt">{lang.noData}</div>
                    ) : (
                        <Table
                            size="middle"
                            columns={projectColumns}
                            dataSource={projectDataSource}
                            rowClassName={this.setProjectRowClassName.bind(this)}
                            onRowClick={this.handleSelectProject.bind(this)}
                        />
                    )}
                </div>
            </div>
        );
    }

    componentDidMount() {
        this.isMountedFlag = true;
        const { projects, plants, listPlantsRequest } = this.props;
        if (!projects || !projects.count()) {
            this.getProjects();
        }
        if (!plants || !plants.count()) {
            listPlantsRequest();
        }
    }

    componentWillUnmount() {
        this.isMountedFlag = false;
    }

    handleAddProject() {
        this.setState({
            AddProjectModal: Form.create()(AddProjectModal),
            projectModalVisible: true,
            modalStatus: 'create',
        });
    }

    handleUpdateProject() {
        const { projectId } = this.state;
        if (!projectId) {
            const { lang } = this.props;
            message.error(lang.noSelectedProject);
            return;
        }
        this.setState({
            AddProjectModal: Form.create()(AddProjectModal),
            projectModalVisible: true,
            modalStatus: 'update',
        });
    }

    handleSelectProject(item) {
        this.setState({
            projectId: item.key,
        });
    }

    setProjectRowClassName(item) {
        const { projectId } = this.state;
        if (item.key == projectId) {
            return 'v-management-table-row-selected';
        }
    }

    handleCancelProjectModal() {
        this.setState({
            projectModalVisible: false,
        });
    }

    handleDeleteProject() {
        const { lang } = this.props;
        const { projectId } = this.state;
        if (!projectId) {
            message.error(lang.selectDeleteProject);
            return;
        }
        if (this.state.isDeleting) {
            return;
        }
        confirm({
            title: lang.confirmDeleteProject,
            onOk: () => {
                this.setState(
                    {
                        isDeleting: true,
                    },
                    () => {
                        this.deleteProjectRequest(projectId);
                    },
                );
            },
            onCancel() {},
        });
    }

    getProjects() {
        const { listProjectsRequest } = this.props;
        this.setState(
            {
                isProjectsLoading: true,
            },
            () => {
                listProjectsRequest(() => {
                    this.setState({
                        isProjectsLoading: false,
                    });
                });
            },
        );
    }

    deleteProjectRequest(projectId) {
        const { lang, setError } = this.props;
        projectApi
            .deleteProject(projectId)
            .then(({ response, body }) => {
                if (this.isMountedFlag) {
                    this.setState({
                        isDeleting: false,
                    });
                    message.success(lang.deletedSuccessfully);
                }
            })
            .then(() => {
                this.isMountedFlag && this.getProjects();
            })
            .catch((err) => {
                if (this.isMountedFlag) {
                    this.setState({
                        isDeleting: false,
                    });
                    setError(err);
                }
            });
    }

    handleSureSaveProject(data) {
        const { lang } = this.props;
        const { projectId, isSubmitting, modalStatus } = this.state;
        const { plantId, projectCode, projectName, projectState, projectDescription, pdfReportsLocation, ilReportsLocation } = data || {};
        if (isSubmitting) {
            return;
        }
        this.setState(
            {
                isSubmitting: true,
            },
            () => {
                const options = {
                    project: {
                        state: projectState || 1,
                        code: projectCode,
                        name: projectName,
                        category: 'Vehicle',
                        plantId: plantId,
                        description: projectDescription,
                        detail: {
                            extraAttributes: {
                                pdfReportsLocation: pdfReportsLocation,
                                ilReportsLocation: ilReportsLocation,
                            },
                        },
                    },
                };
                if (modalStatus == 'update') {
                    options.projectId = projectId;
                    projectId && this.editProjectRequest(options);
                } else if (modalStatus == 'create') {
                    this.createProjectRequest(options);
                }
            },
        );
    }

    editProjectRequest(project) {
        const { lang, setError } = this.props;
        projectApi
            .editProject(project)
            .then(({ response, body }) => {
                if (this.isMountedFlag) {
                    this.setState({
                        isSubmitting: false,
                        projectModalVisible: false,
                    });
                    message.success(lang.editSuccessfully);
                }
            })
            .then(() => {
                this.isMountedFlag && this.getProjects();
            })
            .catch((err) => {
                if (this.isMountedFlag) {
                    this.setState({
                        isSubmitting: false,
                    });
                    setError(err);
                }
            });
    }

    createProjectRequest(project) {
        const { lang, setError } = this.props;
        projectApi
            .createProject(project)
            .then(({ response, body }) => {
                if (this.isMountedFlag) {
                    this.setState({
                        isSubmitting: false,
                        projectModalVisible: false,
                    });
                    message.success(lang.addSuccessfully);
                }
            })
            .then(() => {
                this.isMountedFlag && this.getProjects();
            })
            .catch((err) => {
                if (this.isMountedFlag) {
                    this.setState({
                        isSubmitting: false,
                    });
                    setError(err);
                }
            });
    }

    handleSelectedPlantChange(value) {
        this.setState({
            selectedPlantId: value,
        });
    }
}

ProjectManagementPage.contextTypes = {
    router: PropTypes.object.isRequired,
};

export default reduxUtility.connectComponent({
    component: ProjectManagementPage,
    stateProps: ['lang', 'appState', 'plants', 'projects'],
    actionProps: ['setError', 'listProjectsRequest', 'listPlantsRequest'],
});
