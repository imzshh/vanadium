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
        const {partGroups,partId,regionId,noShowLevel,appState,lang} = this.props;
        const {groups,parts} = partGroups || {};
        const isAdmin = webtopUtility.isAdminUser(appState);
        let selectedKey = '';
        if(partId){
            selectedKey = 'part_' + partId;
        }
        if(regionId){
            selectedKey = 'region_' + regionId;
        }
        let nodes = [],partsInGroup = [];
        if(groups){
            groups.map(group => {
                const subItems = group.subItems;
                let key = 'group' + '_' + group.id;
                let option = <TreeNode key={key} title={group.name}></TreeNode>;
                if(subItems){
                    const partTrees = [];
                    subItems.forEach(item => {
                        partsInGroup.push(item.id);
                        const {permission,name} = webtopUtility.getPartPermissionsByPartId(partGroups,item.id);
                        if(isAdmin || permission){
                            const partKey = 'part' + '_' + item.id;
                            partTrees.push(<TreeNode key={partKey} title={name}></TreeNode>);
                        }
                    });
                    option = <TreeNode key={key} title={group.name}>{partTrees}</TreeNode>;
                }
                nodes.push(option);
            });
        }

        if(parts){
            const partsOutGroup = [];
            parts.forEach(part => {
                const permissions = part.permissions;
                if(isAdmin || (permissions && permissions.length)){
                    if(partsInGroup.indexOf(part.id) == -1){
                        const partKey = 'part'+ '_'+ part.id;
                        partsOutGroup.push(<TreeNode key={partKey} title={part.name}></TreeNode>);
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

    componentWillMount(){
        const {partGroups, listPartsRequest} = this.props;
        if (!partGroups) {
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
        'lang',
        'appState'
    ],
    actionProps: [
        'listPartsRequest'
    ]
});