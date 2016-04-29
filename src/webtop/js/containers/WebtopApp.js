import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Link} from 'react-router';
import {Tree, Col, Row, message} from 'antd';

const TreeNode = Tree.TreeNode;
class WebtopApp extends Component {
    render() {
        const {
            appState,
            groups,
            lang,
        } = this.props;

        return null;
        if (!appState.appLoaded) {
            return <div>{lang.loading}</div>;
        }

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
                <Row>
                    <Col span="4">
                        <Tree defaultExpandAll expandedKeys={keys} onSelect={this.handleCatalogTreeSelect.bind(this)}>
                            {treeNodes}
                        </Tree>
                    </Col>
                    <Col span="20">   {
                        this.props.children
                    }</Col>
                </Row>
            </div>
        )
    }

    componentWillMount() {
        const {appState, children, groups} = this.props;

        // 如果应用状态没有加载，则加载状态
        if (!appState.appLoaded) {
            this.props.loadAppInitialState();
            return;
        }

        const {history} = this.context;

        if (!children) {
            history.pushState(null, '/dashboard');
            return;
        }
    }

    componentWillReceiveProps(newProps) {
        const {appState, error, groups} = newProps;
        if (!appState.appLoaded) {
            return;
        }

        const {history} = this.context;
        const {currentUser} = appState;
        if (!currentUser) {
            history.pushState(null, '/signin');
            return;
        }

        if (error) {
            message.error(error.message);
        }

        if (!groups.count()) {
            this.props.listGroupsRequest();
        }
    }

    handleCatalogTreeSelect(key) {
        this.props.changeAppState({catalogTreeCurrentNode: key});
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
        'loadAppInitialState',
    ]
});
