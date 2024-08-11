/**
 * Created by idas on 2016/7/28.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import { Tree, Input } from 'antd';
const TreeNode = Tree.TreeNode;

class RelatedPartAndDimensionTree extends Component {
    render() {
        const { partId, dimensionId } = this.props;
        let selectedKey = '';
        if (partId) {
            selectedKey = 'part_' + partId;
        }
        if (dimensionId) {
            selectedKey = `dimension_${dimensionId}_part_${partId}`;
        }
        const nodes = this.getPartsOrDimensions();
        if (!nodes.length) {
            return null;
        }
        return (
            <Tree defaultExpandAll onSelect={this.handleSelectedTreeNode.bind(this)} selectedKeys={[selectedKey]}>
                {nodes}
            </Tree>
        );
    }

    componentWillMount() {
        const { partGroups, parts, listPartsRequest } = this.props;
        if (!partGroups || !parts) {
            listPartsRequest();
        }
    }

    getPartsOrDimensions() {
        const { showDimension, data, partGroups, parts, lang } = this.props;
        const { models, dimensions } = data || {};
        if (!data) {
            return [];
        }
        const list = [],
            partInGroup = [];
        const dimensionObj = this.getDimensionData(dimensions);
        partGroups &&
            partGroups.forEach((group) => {
                let option = null;
                const subItems = group.get('subItems');
                const partTree = [];
                subItems &&
                    subItems.forEach((partItem) => {
                        const partItemId = partItem.get('id');
                        partInGroup.push(partItemId);
                        let key = 'part_' + partItemId;
                        let partOption = null;
                        const currentPart = parts.getById(partItemId);
                        if (!currentPart) {
                            return;
                        }
                        if (showDimension) {
                            let dimensionsTree = dimensionObj['part_' + partItemId] || [];
                            if (dimensionsTree.length) {
                                partOption = (
                                    <TreeNode key={key} title={currentPart ? currentPart.get('name') : ''}>
                                        {dimensionsTree}
                                    </TreeNode>
                                );
                            }
                        } else {
                            models &&
                                models.forEach((item) => {
                                    if (partItemId == item.id) {
                                        partOption = <TreeNode key={key} title={currentPart ? currentPart.get('name') : ''} />;
                                    }
                                });
                        }
                        partOption && partTree.push(partOption);
                    });
                if (partTree.length) {
                    option = (
                        <TreeNode key={'group_' + group.get('id')} title={group.get('name')}>
                            {partTree}
                        </TreeNode>
                    );
                }
                option && list.push(option);
            });
        const partOutGroup = [];
        parts &&
            parts.forEach((part) => {
                const partId = part.get('id');
                if (partInGroup.indexOf(partId) == -1) {
                    let key = 'part' + '_' + partId;
                    let partOption = null;
                    if (showDimension) {
                        let dimensionsTree = dimensionObj['part_' + partId] || [];
                        if (dimensionsTree.length) {
                            partOption = (
                                <TreeNode key={key} title={part.get('name')}>
                                    {dimensionsTree}
                                </TreeNode>
                            );
                        }
                    } else {
                        models &&
                            models.forEach((item) => {
                                if (partId == item.id) {
                                    partOption = <TreeNode key={key} title={part.get('name')} />;
                                }
                            });
                    }
                    partOption && partOutGroup.push(partOption);
                }
            });
        if (partOutGroup.length) {
            list.push(
                <TreeNode key="no-group" title={lang.noGroup}>
                    {partOutGroup}
                </TreeNode>,
            );
        }
        return list;
    }

    getDimensionData(dimensions) {
        const dimensionObj = {};
        dimensions &&
            dimensions.forEach((dimension) => {
                let currentDimension = dimensionObj['part_' + dimension.modelId];
                if (!currentDimension) {
                    currentDimension = [];
                }
                if (currentDimension) {
                    let dimensionKey = `dimension_${dimension.id}_part_${dimension.modelId}`;
                    let dimensionNode = <TreeNode key={dimensionKey} title={dimension.name} />;
                    currentDimension.push(dimensionNode);
                }
                dimensionObj['part_' + dimension.modelId] = currentDimension;
            });
        return dimensionObj;
    }

    handleSelectedTreeNode(key) {
        const { onSelect } = this.props;
        if (onSelect) {
            onSelect(key);
        }
    }
}

export default reduxUtility.connectComponent({
    component: RelatedPartAndDimensionTree,
    stateProps: ['partGroups', 'parts', 'lang'],
    actionProps: ['listPartsRequest'],
});
