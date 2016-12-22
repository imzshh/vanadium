/**
 * Created by idas on 2016/7/28.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Row, Tree, Input} from 'antd';
const TreeNode = Tree.TreeNode;

class RelatedPartAndDimensionTree extends Component {

    render(){
        const {groups,partId,dimensionId} = this.props;
        let selectedKey = '';
        if(partId){
            selectedKey = 'part_' + partId;
        }
        if(dimensionId){
            selectedKey = `dimension_${dimensionId}_part_${partId}`;
        }
        let nodes = [];
        const loop = (groups) => {
            if (!groups || !groups.count()) {
                return null;
            }
            groups.map(group => {
                const subGroups = group.get('subGroups');
                let type = group.get('type');
                if(type == 'shop'){
                    const partNodes = this.getShopsChildrens(subGroups);
                    nodes = nodes.concat(partNodes);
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

    getShopsChildrens(groups){
        const {showDimension,data} = this.props;
        if(!groups || !groups.count() || !data){
            return [];
        }
        const {models,dimensions} = data;
        let list = [];
        groups.forEach(item => {
            const subGroups = item.get('subGroups');
            let type = item.get('type');
            if(type == 'line' || type == 'region'){
                return;
            }
            let key = type + '_' + item.get('id');
            let isAddPartTreeNode = false;
            if(type == 'part' && models){
                models.forEach(partItem => {
                    if(partItem.id == item.get('id')){
                        isAddPartTreeNode = true;
                    }
                });
            }else{
                isAddPartTreeNode = true;
            }
            let option = null;
            if(subGroups && type != 'part'){
                let treeHtmlList = this.getShopsChildrens(subGroups);
                if(treeHtmlList.length != 0){
                    option = <TreeNode key={key} title={item.get('code')}>{treeHtmlList}</TreeNode>;
                }
            }else{
                if(showDimension && dimensions){
                    let dimensionsTree = [];
                    dimensions.forEach(dimension => {
                        if(dimension.modelId == item.get('id')){
                            let dimensionKey = `dimension_${dimension.id}_part_${dimension.modelId}`;
                            let dimensionNode = <TreeNode key={dimensionKey} title={dimension.name}></TreeNode>;
                            dimensionsTree.push(dimensionNode);
                        }
                    });
                    if(dimensionsTree.length){
                        option = <TreeNode key={key} title={item.get('code')}>{dimensionsTree}</TreeNode>;
                    }else{
                        option = null;
                    }
                }else{
                    option = <TreeNode key={key} title={item.get('code')} ></TreeNode>;
                }
            }
            if(showDimension){
                if(option){
                    list.push(option);
                }
            }else{
                if(isAddPartTreeNode && option){
                    list.push(option);
                }
            }
        });
        return list;
    }

    handleSelectedTreeNode(key){
        const {onSelect} = this.props;
        if(onSelect){
            onSelect(key);
        }
    }
}

export default reduxUtility.connectComponent({
    component: RelatedPartAndDimensionTree,
    stateProps: [
        'groups',
        'lang'
    ],
    actionProps: [
        'listGroupsRequest'
    ]
});