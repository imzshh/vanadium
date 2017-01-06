/**
 * Created by idas on 2016/7/28.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtopUtility from '../utilities/webtopUtility';
import {Row, Tree, Input} from 'antd';
const TreeNode = Tree.TreeNode;

class RelatedPartAndDimensionTree extends Component {

    render(){
        const {partId,dimensionId} = this.props;
        let selectedKey = '';
        if(partId){
            selectedKey = 'part_' + partId;
        }
        if(dimensionId){
            selectedKey = `dimension_${dimensionId}_part_${partId}`;
        }
        const nodes = this.getPartsOrDimensions();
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
        const {partGroups,listPartsRequest} = this.props;
        if(!partGroups){
            listPartsRequest();
        }
    }

    getPartsOrDimensions(){
        const {showDimension,data,partGroups,lang} = this.props;
        const {groups,parts} = partGroups || {};
        const {models,dimensions} = data || {};
        if(!data){
            return [];
        }
        const list = [],partInGroup = [];
        groups && groups.forEach(group => {
            let option = null;
            const subItems = group.subItems;
            const partTree = [];
            subItems && subItems.forEach(partItem => {
                partInGroup.push(partItem.id);
                let key = 'part' + '_' + partItem.id;
                const {name} = webtopUtility.getPartPermissionsByPartId(partGroups,partItem.id);
                let partOption = null;
                models && models.forEach(item => {
                    if(partItem.id == item.id) {
                        partOption = <TreeNode key={key} title={name} />;
                        let dimensionsTree = [];
                        showDimension && dimensions && dimensions.forEach(dimension => {
                            if (dimension.modelId == partItem.id) {
                                let dimensionKey = `dimension_${dimension.id}_part_${dimension.modelId}`;
                                let dimensionNode = <TreeNode key={dimensionKey} title={dimension.name}/>;
                                dimensionsTree.push(dimensionNode);
                            }
                        });
                        if (dimensionsTree.length) {
                            partOption = <TreeNode key={key} title={name}>{dimensionsTree}</TreeNode>;
                        }else{
                            if(showDimension){
                                partOption = null;
                            }
                        }
                    }
                });
                partOption && partTree.push(partOption);
            });
            if(partTree.length){
                option = <TreeNode key={'group_'+ group.id} title={group.name}>{partTree}</TreeNode>;
            }
            option && list.push(option);
        });
        const partOutGroup = [];
        parts && parts.forEach(part => {
            if(partInGroup.indexOf(part.id) == -1){
                let key = 'part' + '_' + part.id;
                let partOption = null;
                models && models.forEach(item => {
                    if(part.id == item.id) {
                        partOption = <TreeNode key={key} title={part.name}/>;
                        let dimensionsTree = [];
                        showDimension && dimensions && dimensions.forEach(dimension => {
                            if (dimension.modelId == part.id) {
                                let dimensionKey = `dimension_${dimension.id}_part_${dimension.modelId}`;
                                let dimensionNode = <TreeNode key={dimensionKey} title={dimension.name}/>;
                                dimensionsTree.push(dimensionNode);
                            }
                        });
                        if (dimensionsTree.length) {
                            partOption = <TreeNode key={key} title={part.name}>{dimensionsTree}</TreeNode>;
                        }else{
                            if(showDimension){
                                partOption = null;
                            }
                        }
                    }
                });
                partOption && partOutGroup.push(partOption);
            }
        });
        if(partOutGroup.length){
            list.push(<TreeNode key='no-group' title={lang.noGroup}>{partOutGroup}</TreeNode>);
        }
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
        'partGroups',
        'lang'
    ],
    actionProps: [
        'listPartsRequest'
    ]
});