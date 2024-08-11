import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtopUtility from '../utilities/webtopUtility';
import { Row, Tree, Input } from 'antd';
const TreeNode = Tree.TreeNode;

class ProjectsTree extends Component {
    constructor(props) {
        super(props);
        this.state = {
            searchValue: '',
        };
    }

    render() {
        const { plants, projects, projectId, appState, lang } = this.props;
        const { searchValue } = this.state;
        const lowerSearchValue = searchValue && searchValue.toLowerCase();
        let selectedKey = projectId && 'project_' + projectId;

        let plantsTree = [];
        const projectJson = {};
        projects.forEach((project) => {
            const plantId = project.get('plantId');
            const key = plantId ? 'plant_' + plantId : 'no_plant';
            const currentTree = projectJson[key] || [];
            const projectName = project.get('name');
            const lowerProjectName = projectName && projectName.toLowerCase();
            if (searchValue && lowerProjectName.indexOf(lowerSearchValue) == -1) {
                return;
            }
            const projectKey = 'project_' + project.get('id');
            currentTree.push(<TreeNode key={projectKey} title={project.get('name')} />);
            projectJson[key] = currentTree;
        });

        plants &&
            plants.map((plant) => {
                let key = 'plant_' + plant.get('id');
                let option = <TreeNode key={key} title={plant.get('name')} />;
                const projectTree = projectJson[key];
                if (projectTree && projectTree.length) {
                    option = (
                        <TreeNode key={key} title={plant.get('name')}>
                            {projectTree}
                        </TreeNode>
                    );
                }
                plantsTree.push(option);
            });

        const projectTreeInNoPlant = projectJson['no_plant'];
        if (projectTreeInNoPlant && projectTreeInNoPlant.length) {
            plantsTree.push(
                <TreeNode key={'no_plant'} title={lang.noGroup}>
                    {projectTreeInNoPlant}
                </TreeNode>,
            );
        }

        return (
            <div>
                <div style={{ padding: '5px' }}>
                    <Input placeholder={lang.searchPart} value={searchValue} onChange={this.handleSearchProjectChange.bind(this)} />
                </div>
                <Tree defaultExpandAll onSelect={this.handleSelectedTreeNode.bind(this)} selectedKeys={[selectedKey]}>
                    {plantsTree}
                </Tree>
            </div>
        );
    }

    componentDidMount() {
        const { projects, listPartsRequest } = this.props;
        if (!projects || !projects.count()) {
            listPartsRequest();
        }
    }

    shouldComponentUpdate(nextProps, nextStates) {
        return (
            nextProps.plants != this.props.plants ||
            nextProps.projects != this.props.projects ||
            nextProps.lang != this.props.lang ||
            nextProps.appState != this.props.appState ||
            nextProps.projectId != this.props.projectId ||
            nextStates.searchValue != this.state.searchValue
        );
    }

    handleSelectedTreeNode(key) {
        const { onSelect } = this.props;
        onSelect && onSelect(key);
    }

    handleSearchProjectChange(e) {
        this.setState({
            searchValue: e.target.value,
        });
    }
}

export default reduxUtility.connectComponent({
    component: ProjectsTree,
    stateProps: ['plants', 'projects', 'lang', 'appState'],
    actionProps: ['listPartsRequest'],
});
