import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';

import NavMenu from '../components/NavMenu';
import { Icon, Cascader } from 'antd';

class ProjectsNavControl extends Component {
    render() {
        const { lang, appState, routes, projects, plants, params, current, context, showTree } = this.props;
        const { projectId } = this.props.params;

        let url = `/projects/`;
        if (projectId) {
            url = `/projects/${projectId}/`;
        }

        const data = webtop.getProjectsSubNav({ appState, plants, projects, projectId, url, lang });
        let selectKey = current;
        if (data && data.length) {
            selectKey = current || data[0].id;
            data.forEach((item) => {
                if (current.indexOf(item.id) != -1) {
                    selectKey = item.id;
                }
            });
        }

        const treeStyle = showTree && 'v-hide-div';

        const currentNode = [];
        const projectJson = {};
        projects &&
            projects.forEach((project) => {
                const plantId = project.get('plantId');
                const key = plantId ? 'plant_' + plantId : 'no_plant';
                const projectKey = 'project_' + project.get('id');

                if (projectId == project.get('id')) {
                    currentNode.push(key);
                    currentNode.push(projectKey);
                }

                const projectsInPlant = projectJson[key] || [];
                projectsInPlant.push({
                    label: project.get('name'),
                    value: projectKey,
                });
                projectJson[key] = projectsInPlant;
            });

        const plantNodes = [];
        plants &&
            plants.forEach((plant) => {
                const plantKey = 'plant_' + plant.get('id');
                const projectsInplant = projectJson[plantKey] || [];
                plantNodes.push({
                    label: plant.get('name'),
                    value: plantKey,
                    children: projectsInplant,
                });
            });

        const porjectsNoPlant = projectJson['no_plant'];
        if (porjectsNoPlant && porjectsNoPlant.length) {
            plantNodes.push({
                label: lang.noGroup,
                value: 'no_plant',
                children: porjectsNoPlant,
            });
        }

        return (
            <div className="v-two-level-menu">
                <div className={treeStyle}>
                    <div className="v-middle-logo" onClick={this.handleTriggerShowTree.bind(this)}>
                        <a>
                            <Icon type="bars"></Icon>
                        </a>
                    </div>
                    <div className="v-middle-part">
                        <Cascader
                            value={currentNode}
                            options={plantNodes}
                            style={{ width: '200px' }}
                            changeOnSelect
                            allowClear={false}
                            onChange={this.handleGetProjectInfo.bind(this)}
                        />
                    </div>
                </div>
                <div className="v-middle-menu">
                    <NavMenu data={data} current={selectKey} routes={routes} routeLevel={2} context={context}></NavMenu>
                </div>
            </div>
        );
    }

    handleTriggerShowTree() {
        const { onTrigger } = this.props;
        onTrigger && onTrigger();
    }

    handleGetProjectInfo(keys) {
        const nodeJson = {};
        keys &&
            keys.forEach((key) => {
                const item = key.split('_');
                if (item[0] == 'plant') {
                    nodeJson.plantId = item[1];
                } else if (item[0] == 'project') {
                    nodeJson.projectId = item[1];
                }
            });
        const { onChange } = this.props;
        onChange && onChange(nodeJson);
    }
}

export default reduxUtility.connectComponent({
    component: ProjectsNavControl,
    stateProps: ['lang', 'projects', 'plants', 'appState'],
    actionProps: [],
});
