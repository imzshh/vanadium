/**
 * Created by benyue.liu on 2017/7/20.
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import * as reduxUtility from '../utilities/reduxUtility';

import LoadingControl from 'LoadingControl';
import {Button, Menu, message, Modal, Form, Input, Select} from 'antd';
const FormItem = Form.Item;
const MenuItem = Menu.Item;
const confirm = Modal.confirm;
const Option = Select.Option;

import * as projectApi from '../apis/projectApi';

class ProjectManagementPage extends Component{

    constructor(props){
        super(props);
        const { plants } = props;
        const initPlantId = plants && plants[0] && (plants[0].get('id') + '');
        this.state = {
            projectCode: null,
            projectName: null,
            projectDescription: '',
            plantId: initPlantId || '',
            isSubmitting: false,
            isDeleting: false,
            isProjectsLoading: false
        };
    }

    render(){
        const {lang, projects, plants} = this.props;
        const {projectId} = this.props.params;
        const {plantId, projectCode, projectName, projectDescription, isSubmitting, isDeleting, isProjectsLoading} = this.state;
        const formItemLayout = {
            labelCol: { span: 8 },
            wrapperCol: { span: 16}
        };
        const btnLayout = {
            wrapperCol: { span: 16,offset: 8}
        };

        return (
            <div className="v-setting-page">
                <div className="v-setting-tools">
                    <Button type="primary" onClick={this.handleAddProject.bind(this)}>{lang.add}</Button>
                    <Button loading={isDeleting} disabled={isDeleting} onClick={this.handleDeleteProject.bind(this)}>{lang.delete}</Button>
                </div>
                {
                    isProjectsLoading ? <div className="v-setting-left-nav">
                        <LoadingControl isLoading={isProjectsLoading}/>
                    </div>
                        :
                        <div className="v-setting-left-nav">
                            {
                                projects && projects.count() ?
                                    <Menu selectedKeys={[projectId]} onClick={this.handleSelectProject.bind(this)}>
                                        {
                                            projects.map(item => {
                                                const projectId = item.get('id');
                                                const projectName = item.get('name');
                                                return <MenuItem key={projectId} id={projectId}>{projectName}</MenuItem>;
                                            })
                                        }
                                    </Menu>
                                    :
                                    <div className="v-no-data-prompt">{lang.noData}</div>
                            }
                        </div>
                }
                <div className="v-setting-right-form">
                    <div className="v-form-container-sm">
                        <Form>
                            <FormItem {...formItemLayout} label={lang.plant}>
                                <Select value={plantId} onChange={this.handleListenPlantIdChange.bind(this)}>
                                    {
                                        plants && plants.map(plant => {
                                            return <Option key={plant.get('id')} value={plant.get('id')}>{plant.get('code')}</Option>
                                        })
                                    }
                                </Select>
                            </FormItem>
                            <FormItem {...formItemLayout} label={lang.NO}>
                                <Input value={projectCode} onChange={this.handleListenCodeChange.bind(this)}/>
                            </FormItem>
                            <FormItem {...formItemLayout} label={lang.name}>
                                <Input value={projectName} onChange={this.handleListenNameChange.bind(this)}/>
                            </FormItem>
                            <FormItem {...formItemLayout} label={lang.description}>
                                <Input type="textarea" value={projectDescription} onChange={this.handleListenDescriptionChange.bind(this)}/>
                            </FormItem>
                            <FormItem {...btnLayout}>
                                <Button type="primary" loading={isSubmitting} disabled={isSubmitting} onClick={this.handlerSaveProjectSetting.bind(this)}>{lang.save}</Button>
                            </FormItem>
                        </Form>
                    </div>
                </div>
            </div>
        )
    }

    componentDidMount(){
        this.isMountedFlag = true;
        const {projects, plants, listPlantsRequest} = this.props;
        if (!projects || !projects.count()) {
            this.getProjects();
        }
        if(!plants || !plants.count()){
            listPlantsRequest((err,data) => {
                if(this.isMountedFlag && data){
                    this.setState({
                        plantId: data[0] && data[0].id
                    });
                }
            });
        }
    }

    componentDidUpdate(nextProps){
        const {projects} = this.props;
        const {projectId} = this.props.params;
        if(projects != nextProps.projects){
            this.setInitProject();
        }
        if(projectId != nextProps.params.projectId){
            if(projectId){
                this.setInitProject();
            }else{
                this.setState({
                    projectCode: null,
                    projectName: null,
                    projectDescription: '',
                    plantId: ''
                });
            }
        }
    }

    setInitProject(){
        const {projects} = this.props;
        const {projectId} = this.props.params;
        const project = projects && projectId && projects.find(item => projectId == item.get('id'));
        if(project){
            this.setState({
                projectCode: project.get('code'),
                projectName: project.get('name'),
                projectDescription: project.get('description'),
                plantId: project.get('plantId') || '',
            });
        }
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    handleAddProject(){
        this.context.router.push(`/admin/projects`);
    }

    handleListenPlantIdChange(value){
        this.setState({
            plantId: value
        });
    }

    handleListenDescriptionChange(e){
        this.setState({
            projectDescription: e.target.value,
        });
    }

    handleListenCodeChange(e){
        this.setState({
            projectCode: e.target.value,
        });
    }

    handleListenNameChange(e){
        this.setState({
            projectName: e.target.value,
        });
    }

    handleSelectProject(e){
        this.context.router.push(`/admin/projects/${e.key}`);
    }

    handleDeleteProject(){
        const {lang} = this.props;
        const {projectId} = this.props.params;
        if(!projectId){
            message.error(lang.selectDeleteProject);
            return;
        }
        if(this.state.isDeleting){
            return;
        }
        confirm({
            title: lang.confirmDeleteProject,
            onOk: () => {
                this.setState({
                    isDeleting: true
                },() => {
                    this.deleteProjectRequest(projectId);
                });
            },
            onCancel() {}
        });
    }

    getProjects(){
        const {listProjectsRequest} = this.props;
        this.setState({
            isProjectsLoading: true
        },() => {
            listProjectsRequest(() => {
                this.setState({
                    isProjectsLoading: false
                });
            });
        });
    }

    deleteProjectRequest(projectId){
        const {lang, setError} = this.props;
        projectApi.deleteProject(projectId).then(({response, body}) => {
            if(this.isMountedFlag){
                this.setState({
                    projectCode: null,
                    projectName: null,
                    projectDescription: null,
                    plantId: '',
                    isDeleting: false
                });
                this.context.router.push(`/admin/projects`);
                message.success(lang.deletedSuccessfully);
            }
        }).then(() => {
            this.isMountedFlag && this.getProjects();
        }).catch(err => {
            if(this.isMountedFlag){
                this.setState({
                    isDeleting: false
                });
                setError(err);
            }
        });
    }

    handlerSaveProjectSetting(){
        const {projectId} = this.props.params;
        const {plantId, projectCode, projectName, projectDescription, isSubmitting} = this.state;
        const project = {
            code: projectCode,
            name: projectName,
            category: "Vehicle",
            plantId: plantId,
            description: projectDescription
        };
        const options = {
            project: project
        };
        if(projectId){
            options.projectId = projectId;
            !isSubmitting && this.setState({
                isSubmitting: true
            },() => {
                this.editProjectRequest(options);
            });
        }else{
            this.createProjectRequest(options);
        }
    }

    editProjectRequest(project){
        const {lang, setError} = this.props;
        projectApi.editProject(project).then(({response, body}) => {
            if(this.isMountedFlag){
                this.setState({
                    isSubmitting: false
                });
                message.success(lang.editSuccessfully);
            }
        }).then(() => {
            this.isMountedFlag && this.getProjects();
        }).catch(err => {
            if(this.isMountedFlag){
                this.setState({
                    isSubmitting: false
                });
                setError(err);
            }
        });
    }

    createProjectRequest(project){
        const {lang, setError} = this.props;
        projectApi.createProject(project).then(({response, body}) => {
            if(this.isMountedFlag){
                const projectId = body.project && body.project.id;
                this.context.router.push(`/admin/projects/${projectId}`);
                message.success(lang.addSuccessfully);
            }
        }).then(() => {
            this.isMountedFlag && this.getProjects();
        }).catch(err => {
            if(this.isMountedFlag){
                setError(err);
            }
        });
    }
}

ProjectManagementPage.contextTypes = {
    router: PropTypes.object.isRequired
};

export default reduxUtility.connectComponent({
    component: ProjectManagementPage,
    stateProps: [
        'lang',
        'plants',
        'projects'
    ],
    actionProps: [
        'setError',
        'listProjectsRequest',
        'listPlantsRequest'
    ]
});