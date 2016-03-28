import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';

import {Link} from 'react-router';
import {
    Tree,
    Col,
    Row,
} from 'antd';
const TreeNode = Tree.TreeNode;
class WebtopApp extends Component {
    componentWillMount() {
        const {children, currentUser, groups} = this.props;
        const {history} = this.context;
        if (!children) {
            history.pushState(null, '/dashboard');
            return;
        }

        if (!groups.count()) {
            this.props.listGroupsRequest();
        }
    }
    handleCatalogTreeSelect(key) {
        this.props.changeAppState({catalogTreeCurrentNode : key});
    }
    render() {
        const {groups,appState} = this.props;
        var keys = [];
        const loop = groups => {
            if (!groups || !groups.count()) {
                return null;
            }
            let nodes = [];
            groups.forEach(group => {
                const subGroups = group.get('subGroups');
                const key = group.get('type') + '-' + group.get('id');
                nodes.push(<TreeNode title={group.get('code')} key={key}>{loop(subGroups)}</TreeNode>);
                keys.push(key);
            });
            return nodes;
        };
        const treeNodes = loop(groups);
        
        return (
            <div>
                {appState.catalogTreeCurrentNode}
                <Row>
                    <Col span="6">
                        <Tree defaultExpandAll expandedKeys={keys} onSelect={this.handleCatalogTreeSelect.bind(this)}>
                            {treeNodes}
                        </Tree>
                    </Col>
                    <Col span="18">   {
                        this.props.children
                    }</Col>
                </Row>

            </div>
        )
    }
}

WebtopApp.contextTypes = {
    history: PropTypes.object.isRequired
};

export default reduxUtility.connectComponent({
    component: WebtopApp,
    stateProps: [
        'appState',
        'currentUser',
        'error',
        'groups',
        'lang',
    ],
    actionProps: [
        'changeAppState',
        'clearError',
        'listGroupsRequest',
    ]
});
