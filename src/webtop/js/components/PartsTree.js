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
        const {groups,partId,regionId,noShowLevel,appState} = this.props;
        const isAdmin = webtopUtility.isAdminUser(appState);
        let selectedKey = '';
        if(partId){
            selectedKey = 'part_' + partId;
        }
        if(regionId){
            selectedKey = 'region_' + regionId;
        }
        let nodes = [];
        const loop = (groups) => {
            if (!groups || !groups.count()) {
                return null;
            }
            groups.map(group => {
                const subGroups = group.get('subGroups');
                let type = group.get('type');
                if(type == 'part'){
                    if(noShowLevel == type){
                        return;
                    }
                    const permissions = group.get('permissions');
                    if(isAdmin || (permissions && permissions.count())){
                        let key = type + '_' + group.get('id');
                        let option = <TreeNode key={key} title={group.get('code')}></TreeNode>;
                        if(subGroups && subGroups.count()){
                            const regionTrees = [];
                            subGroups.forEach(item => {
                                const regionKey = item.get('type') + '_' + item.get('id');
                                regionTrees.push(<TreeNode key={regionKey} title={item.get('code')}></TreeNode>);
                            });
                            option = <TreeNode key={key} title={group.get('code')}>{regionTrees}</TreeNode>;
                        }
                        nodes.push(option);
                    }
                }else{
                    loop(subGroups);
                }
            });
        };

        loop(groups);

        return (
            <Tree defaultExpandAll onSelect={this.handleSelectedTreeNode.bind(this)} selectedKeys={[selectedKey]}>
                {nodes}
            </Tree>
        )
    }

    componentWillMount(){
        const {groups, listGroupsRequest} = this.props;
        if (!groups.count()) {
            listGroupsRequest();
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
        'groups',
        'lang',
        'appState'
    ],
    actionProps: [
        'listGroupsRequest'
    ]
});