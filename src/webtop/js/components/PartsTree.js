/**
 * Created by Administrator on 2016-7-5.
 */
import React, {Component} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtopUtility from '../utilities/webtopUtility';
import {Row, Tree, Input} from 'antd';
const TreeNode = Tree.TreeNode;

class PartsTree extends Component {

    render(){
        const {plants, projects, parts, partId, appState, lang} = this.props;
        let selectedKey = '';
        if(partId){
            selectedKey = 'part_' + partId;
        }
        let nodes = [],partsInGroup = [];
        if(plants && parts){
            plants.map(plant => {
                let key = 'plant_' + plant.get('id');
                let option = <TreeNode key={key} title={plant.get('name')}/>;
                if(projects){
                    const projectTrees = [];
                    projects.forEach(project => {
                        if(project.get('plantId') != plant.get('id')){
                            return;
                        }
                        const projectKey = 'project_' + project.get('id');
                        const partTrees = [];
                        parts.forEach(item => {
                            if(item.get('projectId') != project.get('id') || item.get('plantId') != plant.get('id')){
                                return;
                            }
                            partsInGroup.push(item.get('id'));
                            const partKey = 'part_' + item.get('id');
                            const currentPart = parts.getById(item.get('id'));
                            if(currentPart && webtopUtility.hasPartPermission(appState,currentPart)){
                                partTrees.push(<TreeNode key={partKey} title={currentPart && currentPart.get('name')}/>);
                            }
                        });
                        projectTrees.push(<TreeNode key={projectKey} title={project.get('name')}>{partTrees}</TreeNode>);
                    });
                    option = <TreeNode key={key} title={plant.get('name')}>{projectTrees}</TreeNode>;
                }
                nodes.push(option);
            });
        }

        if(parts){
            const partsOutGroup = [];
            parts.forEach(part => {
                if(webtopUtility.hasPartPermission(appState,part)){
                    if(partsInGroup.indexOf(part.get('id')) == -1){
                        const partKey = 'part_'+ part.get('id');
                        partsOutGroup.push(<TreeNode key={partKey} title={part.get('name')}/>);
                    }
                }
            });
            if(partsOutGroup.length){
                nodes.push(<TreeNode key={'no-group'} title={lang.noGroup}>{partsOutGroup}</TreeNode>);
            }
        }

        return (
            <Tree defaultExpandAll onSelect={this.handleSelectedTreeNode.bind(this)} selectedKeys={[selectedKey]}>
                {nodes}
            </Tree>
        )
    }

    componentDidMount(){
        const {parts,listPartsRequest} = this.props;
        if (!parts || !parts.count()) {
            listPartsRequest();
        }
    }

    handleSelectedTreeNode(key){
        const { onSelect } = this.props;
        onSelect && onSelect(key);
    }
}

export default reduxUtility.connectComponent({
    component: PartsTree,
    stateProps: [
        'parts',
        'plants',
        'projects',
        'lang',
        'appState'
    ],
    actionProps: [
        'listPartsRequest'
    ]
});