/**
 * Created by benyue.liu on 2016/9/5.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtopUtility from '../utilities/webtopUtility';

import ModalControl from './ModalControl';
import { Modal, Tree } from 'antd';
const TreeNode = Tree.TreeNode;

class SelectPartOrRegionModal extends Component {
    constructor(props) {
        super(props);
        this.state = {
            selectedKey: '',
        };
    }

    render() {
        const { partGroups, parts, lang, visible, appState, nodeType } = this.props;
        const { selectedKey } = this.state;
        let nodes = [],
            node_type = nodeType || 'part',
            partInGroup = [];
        partGroups &&
            partGroups.forEach((group) => {
                const groupId = group.get('id');
                const groupName = group.get('name');
                const subItems = group.get('subItems');
                let option = <TreeNode key={'group_' + groupId} title={groupName} />;
                const partOption = [];
                subItems &&
                    subItems.forEach((item) => {
                        const itemId = item.get('id');
                        partInGroup.push(itemId);
                        const currentPart = parts.getById(itemId);
                        if (currentPart && webtopUtility.hasPartPermission(appState, currentPart)) {
                            const regionOption = this.getRegionsNode(itemId);
                            if (regionOption && regionOption.length) {
                                partOption.push(
                                    <TreeNode key={'part_' + itemId} title={currentPart && currentPart.get('name')}>
                                        {regionOption}
                                    </TreeNode>,
                                );
                            } else {
                                partOption.push(<TreeNode key={'part_' + itemId} title={currentPart && currentPart.get('name')} />);
                            }
                        }
                    });
                if (partOption.length) {
                    option = (
                        <TreeNode key={'group_' + groupId} title={groupName}>
                            {partOption}
                        </TreeNode>
                    );
                }
                nodes.push(option);
            });
        const partOutGroup = [];
        parts &&
            parts.forEach((part) => {
                if (webtopUtility.hasPartPermission(appState, part)) {
                    if (partInGroup.indexOf(part.get('id')) == -1) {
                        const regionOption = this.getRegionsNode(part.get('id'));
                        if (regionOption && regionOption.length) {
                            partOutGroup.push(
                                <TreeNode key={'part_' + part.get('id')} title={part.get('name')}>
                                    {regionOption}
                                </TreeNode>,
                            );
                        } else {
                            partOutGroup.push(<TreeNode key={'part_' + part.get('id')} title={part.get('name')} />);
                        }
                    }
                }
            });
        if (partOutGroup.length) {
            nodes.push(
                <TreeNode key="no-group" title={lang.noGroup}>
                    {partOutGroup}
                </TreeNode>,
            );
        }
        const treeStyle = {
            height: 400,
            width: '100%',
            overflow: 'auto',
        };

        return (
            <ModalControl
                maskClosable={false}
                title={lang.selectPartOrRegion}
                visible={visible}
                onCancel={this.handleCancelModal.bind(this)}
                onOk={this.handleSureSelectedPart.bind(this)}
            >
                <div style={treeStyle}>
                    {nodes && nodes.length ? (
                        <Tree defaultExpandAll onSelect={this.handleSelectedTreeNode.bind(this)} selectedKeys={[selectedKey]}>
                            {nodes}
                        </Tree>
                    ) : (
                        ''
                    )}
                </div>
            </ModalControl>
        );
    }

    componentWillMount() {
        const { current } = this.props;
        if (current) {
            this.setState({
                selectedKey: current,
            });
        }
    }

    componentDidMount() {
        const { partGroups, parts, listPartsRequest } = this.props;
        if (!partGroups || !partGroups.count() || !parts || !parts.count()) {
            listPartsRequest();
        }
    }

    componentWillReceiveProps(nextProps) {
        const { current } = nextProps;
        if (current && current != this.props.current) {
            this.setState({
                selectedKey: current,
            });
        }
    }

    getRegionsNode(partId) {
        const { parts } = this.props;
        const nodeList = [];
        if (!parts || !parts.count()) {
            return nodeList;
        }
        parts.forEach((part) => {
            const regions = part.get('regions');
            if (part.get('id') === partId) {
                regions &&
                    regions.forEach((item) => {
                        nodeList.push(<TreeNode key={'region_' + item.get('id')} title={item.get('code')} />);
                    });
            }
        });
        return nodeList;
    }

    handleSelectedTreeNode(key) {
        this.setState({
            selectedKey: key[0],
        });
    }

    handleSureSelectedPart() {
        const { onSelected, onShowModal } = this.props;
        const { selectedKey } = this.state;
        if (onSelected) {
            onSelected(selectedKey);
        }
        if (onShowModal) {
            onShowModal(false);
        }
    }

    handleCancelModal() {
        const { onShowModal } = this.props;
        if (onShowModal) {
            onShowModal(false);
        }
    }
}

export default reduxUtility.connectComponent({
    component: SelectPartOrRegionModal,
    stateProps: ['lang', 'partGroups', 'parts', 'appState'],
    actionProps: ['listPartsRequest'],
});
