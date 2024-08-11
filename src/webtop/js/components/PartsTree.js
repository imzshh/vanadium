/**
 * Created by Administrator on 2016-7-5.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtopUtility from '../utilities/webtopUtility';

import FontAwesome from 'FontAwesome';
import { Row, Tree, Input } from 'antd';
const TreeNode = Tree.TreeNode;

class PartsTree extends Component {
    constructor(props) {
        super(props);
        this.state = {
            searchValue: '',
        };
    }

    render() {
        const { plants, projects, parts, prompt, partId, projectId, appState, lang, defaultExpandAll = false } = this.props;
        if (!plants || !plants.count()) {
            return null;
        }
        const { searchValue } = this.state;
        const lowerSearchValue = searchValue && searchValue.toLowerCase();
        let selectedKey = '';
        let placeholder = prompt;
        if (partId) {
            selectedKey = 'part_' + partId;
            placeholder = lang.searchPart;
        }
        if (projectId) {
            selectedKey = 'project_' + projectId;
            placeholder = lang.searchProject;
        }
        let nodes = [],
            partsInGroup = [];
        if (plants && parts) {
            plants.map((plant) => {
                var plantCategory = plant.get('category');
                if (plantCategory == 'MotorFactory' && !webtopUtility.hasRightToAccessMotorFactory(appState)) {
                    return null;
                }
                if (plantCategory == 'Supplier' && !webtopUtility.hasRightToAccessSupplierFactory(appState)) {
                    return null;
                }
                let key = 'plant_' + plant.get('id');
                const plantTitle = (
                    <span>
                        <FontAwesome type="industry" /> {plant.get('name')}
                    </span>
                );
                let option = <TreeNode key={key} title={plantTitle} />;
                if (projects) {
                    const projectTrees = [];
                    projects.forEach((project) => {
                        if (project.get('plantId') != plant.get('id')) {
                            return;
                        }

                        const projectName = project.get('name');
                        const lowerProjecttName = projectName && projectName.toLowerCase();

                        const projectKey = 'project_' + project.get('id');
                        const partTrees = [];
                        parts.forEach((item) => {
                            if (item.get('projectId') != project.get('id') || item.get('plantId') != plant.get('id')) {
                                return;
                            }
                            partsInGroup.push(item.get('id'));
                            const partKey = 'part_' + item.get('id');
                            const partName = item.get('name');
                            let partCode = item.get('code');
                            const lowerPartName = partName && partName.toLowerCase();
                            const lowerPartCode = partCode && partCode.toLowerCase();
                            if (searchValue && lowerPartName.indexOf(lowerSearchValue) == -1 && lowerPartCode.indexOf(lowerSearchValue) == -1) {
                                return;
                            }
                            if (true) {
                                partCode = partCode && `(${partCode})`;
                                const partTitle = (
                                    <span>
                                        <FontAwesome type="cube" /> {partName} {partCode}
                                    </span>
                                );
                                partTrees.push(<TreeNode key={partKey} title={partTitle} />);
                            }
                        });
                        if (searchValue && lowerProjecttName.indexOf(lowerSearchValue) == -1 && !partTrees.length) {
                            return;
                        }
                        const projectTitle = (
                            <span>
                                <FontAwesome type="cubes" /> {project.get('name')}
                            </span>
                        );
                        projectTrees.push(
                            <TreeNode key={projectKey} title={projectTitle}>
                                {partTrees}
                            </TreeNode>,
                        );
                    });

                    option = (
                        <TreeNode key={key} title={plantTitle}>
                            {projectTrees}
                        </TreeNode>
                    );
                }
                nodes.push(option);
            });
        }

        if (parts) {
            const partsOutGroup = [];
            parts.forEach((part) => {
                if (webtopUtility.hasPartPermission(appState, part)) {
                    if (partsInGroup.indexOf(part.get('id')) == -1) {
                        const partKey = 'part_' + part.get('id');
                        const partName = part.get('name');
                        let partCode = part.get('code');
                        const lowerPartName = partName && partName.toLowerCase();
                        const lowerPartCode = partCode && partCode.toLowerCase();
                        if (partId && searchValue && lowerPartName.indexOf(lowerSearchValue) == -1 && lowerPartCode.indexOf(lowerSearchValue) == -1) {
                            return;
                        }
                        partCode = partCode && `(${partCode})`;
                        const partTitle = (
                            <span>
                                <FontAwesome type="cube" /> {partName} {partCode}
                            </span>
                        );
                        partsOutGroup.push(<TreeNode key={partKey} title={partTitle} />);
                    }
                }
            });
            if (partsOutGroup.length) {
                nodes.push(
                    <TreeNode key={'no-group'} title={lang.noGroup}>
                        {partsOutGroup}
                    </TreeNode>,
                );
            }
        }

        const treeProps = {};
        if (defaultExpandAll) {
            treeProps.defaultExpandAll = defaultExpandAll;
        } else {
            treeProps.defaultExpandedKeys = [selectedKey];
        }
        return (
            <div className="v-parts-tree-container">
                <div style={{ padding: '5px', maxWidth: 250 }}>
                    <Input placeholder={lang.query} value={searchValue} onChange={this.handleSearchPartChange.bind(this)} />
                </div>
                <div className="v-parts-tree-nodes">
                    <Tree {...treeProps} onSelect={this.handleSelectedTreeNode.bind(this)} selectedKeys={[selectedKey]}>
                        {nodes}
                    </Tree>
                </div>
            </div>
        );
    }

    shouldComponentUpdate(nextProps, nextStates) {
        return (
            nextProps.plants != this.props.plants ||
            nextProps.projects != this.props.projects ||
            nextProps.lang != this.props.lang ||
            nextProps.parts != this.props.parts ||
            nextProps.appState != this.props.appState ||
            nextProps.partId != this.props.partId ||
            nextProps.projectId != this.props.projectId ||
            nextStates.searchValue != this.state.searchValue
        );
    }

    handleSelectedTreeNode(key) {
        const { onSelect } = this.props;
        onSelect && onSelect(key);
    }

    handleSearchPartChange(e) {
        this.setState({
            searchValue: e.target.value,
        });
    }
}

export default reduxUtility.connectComponent({
    component: PartsTree,
    stateProps: ['parts', 'plants', 'projects', 'lang', 'appState'],
    actionProps: ['listPartsRequest'],
});
