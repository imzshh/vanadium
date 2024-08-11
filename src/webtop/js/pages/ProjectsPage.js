import React, { Component } from 'react';
import PropTypes from 'prop-types';
import * as apiUtility from '../utilities/apiUtility';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtopUtility from '../utilities/webtopUtility';
import { Icon, Tooltip, Form } from 'antd';

import AddPartSetModal from '../components/AddPartSetModal';
import ProjectsNavControl from '../components/ProjectsNavControl';
import PartsTree from '../components/PartsTree';

class ProjectsPage extends Component {
    constructor(props) {
        super(props);
        let { isTree } = apiUtility.getParams();
        this.state = {
            isTree: isTree == 'true',
            AddPartSetModal: Form.create()(AddPartSetModal),
        };
    }

    render() {
        const { lang, routes, params, projects, appState, plants } = this.props;
        const { projectId } = this.props.params;
        const { isTree, addPartModalVisible, AddPartSetModal } = this.state;
        let current = '';
        if (routes[2] || projectId) {
            current = routes[2] ? routes[2].path : projectId;
        }

        if (!projects || !projects.count()) {
            return null;
        }

        const project = projectId && projects.getById(projectId);
        const canAddPart = project && webtopUtility.hasRightToPerformPlantAction(appState, plants, project, 'model', 'add');

        return (
            <div className="v-relative-container">
                <div className={isTree ? 'v-part-tree-container' : 'v-hide-container'}>
                    <div className="v-part-tree-btn">
                        {canAddPart ? (
                            <Tooltip placement="top" title={lang.addPart}>
                                <Icon type="plus" onClick={this.handleAddPartClick.bind(this)}></Icon>
                            </Tooltip>
                        ) : null}
                        <Tooltip placement="top" title={lang.closeNavigation}>
                            <Icon type="cross" onClick={this.handleTriggerShowProjectTree.bind(this)}></Icon>
                        </Tooltip>
                    </div>
                    <div className="v-part-tree">
                        <PartsTree projectId={projectId} onSelect={this.getProjectsTreeNode.bind(this)}></PartsTree>
                    </div>
                    <AddPartSetModal visible={addPartModalVisible} onCancel={this.handleCancelPartModal.bind(this)} />
                </div>
                <div className="v-normal-container">
                    <ProjectsNavControl
                        routes={routes}
                        current={current}
                        params={params}
                        onChange={this.handleGetProject.bind(this)}
                        showTree={isTree}
                        context={this.context}
                        onTrigger={this.showProjectsTreeCard.bind(this)}
                    />
                    <div className={isTree ? 'v-project-tree-page' : 'v-second-nav-page'}>{this.props.children}</div>
                </div>
            </div>
        );
    }

    handleAddPartClick() {
        this.setState({
            addPartModalVisible: true,
            AddPartSetModal: Form.create()(AddPartSetModal),
        });
    }

    handleCancelPartModal() {
        this.setState({
            addPartModalVisible: false,
        });
    }

    handleTriggerShowProjectTree() {
        const { isTree } = this.state;
        this.setState({
            isTree: !isTree,
        });
    }

    showProjectsTreeCard() {
        const { isTree } = this.state;
        this.setState({
            isTree: !isTree,
        });
    }

    getProjectsTreeNode(key) {
        let { isTree } = apiUtility.getParams();
        if (key[0]) {
            let nodes = key[0].split('_');
            if (nodes[0] == 'project') {
                this.changeProjectIdInLocationUrl(nodes[1]);
            } else if (nodes[0] == 'part') {
                this.context.router.push(`/parts/${nodes[1]}?isTree=${isTree}`);
            }
        }
    }

    handleGetProject(project) {
        const { projectId } = project || {};
        projectId && this.changeProjectIdInLocationUrl(projectId);
    }

    changeProjectIdInLocationUrl(id) {
        const { routes, projects, appState, lang, plants } = this.props;
        let url = `/projects/${id}`;
        const navList = webtopUtility.getProjectsSubNav({ appState, plants, projects, projectId: id, url: url + '/', lang });
        if (routes) {
            if (routes.length == 2) {
                if (navList && navList.length) {
                    url = url + `/${navList[0].id}`;
                }
            } else if (routes.length == 3) {
                let path = this.getCurrentRoutePath(routes[2].path);
                if (path) {
                    url = url + '/' + path;
                }
            } else if (routes.length == 4) {
                let path2 = this.getCurrentRoutePath(routes[2].path);
                let path3 = this.getCurrentRoutePath(routes[3].path);
                if (path2) {
                    url = url + '/' + path2;
                    if (path3) {
                        url = url + '/' + path3;
                    }
                }
            }
        }
        let { isTree } = apiUtility.getParams();
        if (isTree) {
            url = `${url}?isTree=${isTree}`;
        }
        this.context.router.push(url);
    }

    getCurrentRoutePath(path) {
        let newPath = path;
        if (!newPath) {
            return newPath;
        }
        if (newPath.indexOf('/') != -1) {
            const pathList = path.split('/');
            newPath = pathList[0];
            if (newPath && newPath.indexOf(':') != -1) {
                newPath = '';
            }
        } else if (newPath.indexOf(':') != -1) {
            newPath = '';
        }
        return newPath;
    }
}

ProjectsPage.contextTypes = {
    router: PropTypes.object.isRequired,
};

export default reduxUtility.connectComponent({
    component: ProjectsPage,
    stateProps: ['lang', 'projects', 'appState', 'plants'],
    actionProps: ['listPartsRequest'],
});
