/**
 * Created by Administrator on 2016-7-5.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtopUtility from '../utilities/webtopUtility';
import {Row, Tree, Input} from 'antd';
const TreeNode = Tree.TreeNode;

class PartsTree extends Component {

    render(){
        const {partGroups,parts,partId,regionId,noShowLevel,appState,lang} = this.props;
        const isAdmin = webtopUtility.isAdminUser(appState);
        let selectedKey = '';
        if(partId){
            selectedKey = 'part_' + partId;
        }
        if(regionId){
            selectedKey = 'region_' + regionId;
        }
        let nodes = [],partsInGroup = [];
        if(partGroups && parts){
            partGroups.map(group => {
                const subItems = group.get('subItems');
                let key = 'group' + '_' + group.get('id');
                let option = <TreeNode key={key} title={group.get('name')}/>;
                if(subItems){
                    const partTrees = [];
                    subItems.forEach(item => {
                        partsInGroup.push(item.get('id'));
                        const partKey = 'part_' + item.get('id');
                        const currentPart = parts.getById(item.get('id'));
                        if(webtopUtility.isExistPartPermission(appState,currentPart)){
                            partTrees.push(<TreeNode key={partKey} title={currentPart && currentPart.get('name')}/>);
                        }
                    });
                    option = <TreeNode key={key} title={group.get('name')}>{partTrees}</TreeNode>;
                }
                nodes.push(option);
            });
        }

        if(parts){
            const partsOutGroup = [];
            parts.forEach(part => {
                if(webtopUtility.isExistPartPermission(appState,part)){
                    if(partsInGroup.indexOf(part.get('id')) == -1){
                        const partKey = 'part'+ '_'+ part.get('id');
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
        const {partGroups,parts,listPartsRequest} = this.props;
        if (!partGroups || !partGroups.count() || !parts || !parts.count()) {
            listPartsRequest();
        }
    }

    handleSelectedTreeNode(key){
        if(this.props.onSelect){
            this.props.onSelect(key);
        }
    }
}

export default reduxUtility.connectComponent({
    component: PartsTree,
    stateProps: [
        'partGroups',
        'parts',
        'lang',
        'appState'
    ],
    actionProps: [
        'listPartsRequest'
    ]
});