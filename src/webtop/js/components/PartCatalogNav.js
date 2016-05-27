import _ from 'lodash';
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Tree} from 'antd';

const TreeNode = Tree.TreeNode;

class PartCatalogNav extends Component {
    render() {
        const {
            appState,
            groups,
            lang,
            } = this.props;

        if (!appState.appLoaded) {
            return <div>{lang.loading}</div>;
        }

        let expandedKeys = this.state && this.state.expandedKeys;

        var keys = [];
        const loop = groups => {
            if (!groups || !groups.count()) {
                return null;
            }
            let nodes = [];
            groups.forEach(group => {
                if (group.get('type') == 'line') {
                    return;
                }

                const subGroups = group.get('subGroups');
                const key = group.get('type') + '-' + group.get('id');
                nodes.push(<TreeNode title={group.get('code')} key={key}>{loop(subGroups)}</TreeNode>);
                keys.push(key);
            });
            return nodes;
        };
        const treeNodes = loop(groups);

        if (!expandedKeys) {
            expandedKeys = keys;
        }

        return (
            <Tree autoExpandParent={false} expandedKeys={expandedKeys} onExpand={this.handleCatalogTreeExpand.bind(this)} onSelect={this.handleCatalogTreeSelect.bind(this)}>
                {treeNodes}
            </Tree>
        )
    }

    componentWillMount() {
        const {groups, listGroupsRequest} = this.props;
        if (!groups.count()) {
            listGroupsRequest();
        }
    }

    handleCatalogTreeExpand(expandedKeys, {expanded, node}) {
        this.setState({expandedKeys});
    }

    handleCatalogTreeSelect(selectedKeys) {
        var selectedNode = null;
        var key = selectedKeys[0];
        if (key) {
            var keyParts = key.split('-');
            selectedNode = {
                type: keyParts[0],
                id: keyParts[1]
            };
        }

        this.props.onSelectedNodeChange({selectedNode});
    }
}

export default reduxUtility.connectComponent({
    component: PartCatalogNav,
    stateProps: [
        'appState',
        'groups',
        'lang',
    ],
    actionProps: [
        'listGroupsRequest',
    ]
});