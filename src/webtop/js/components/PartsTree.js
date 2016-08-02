/**
 * Created by Administrator on 2016-7-5.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Row, Tree, Input} from 'antd';
const TreeNode = Tree.TreeNode;

class PartsTree extends Component {

    render(){
        const {groups,shopId,partId,regionId} = this.props;
        let selectedKey = '';
        if(partId && !isNaN(parseInt(partId))){
            selectedKey = 'part_' + partId;
        }
        if(regionId && !isNaN(parseInt(regionId))){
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
                if(type == 'shop' && group.get('id') == shopId){
                    nodes = this.getShopsChildrens(subGroups);
                }
                loop(subGroups);
            });
        };

        loop(groups);
        if(!nodes.length){
            return null;
        }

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

    getShopsChildrens(array){
        const {noShowLevel,onlyPart} = this.props;
        if(!array){
            return [];
        }
        let list = [];
        array.forEach(item => {
            const subGroups = item.get('subGroups');
            let type = item.get('type');
            let disabled = false;
            if(onlyPart && type != 'part'){
                disabled = true;
            }
            if(type == 'line'){
                return;
            }
            if(noShowLevel == type){
                return;
            }
            let key = type + '_' + item.get('id');
            let option = <TreeNode key={key} title={item.get('code')} disabled={disabled}></TreeNode>;
            if(subGroups){
                option = <TreeNode key={key} title={item.get('code')} disabled={disabled}>{this.getShopsChildrens(subGroups)}</TreeNode>;
            }
            list.push(option);
        });
        return list;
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
        'lang'
    ],
    actionProps: [
        'listGroupsRequest'
    ]
});