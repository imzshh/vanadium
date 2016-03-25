import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';

import {Link} from 'react-router';
import {
    Tree ,
    Col,
    Row,
} from 'antd';
const TreeNode = Tree.TreeNode;
class WebtopApp extends Component {
    componentWillMount() {
        console.log('componentWillMount')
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

    render() {
        const {groups} = this.props;
        console.log(groups);
        <groups className="forEach"></groups>
        return (
            <div>
                <Row>
                    <Col span="18">
                        <Tree>
                            <TreeNode title="parent 1" key="0-0">
                                <TreeNode title="parent 1-0" key="0-0-0">
                                    <TreeNode title="leaf" key="0-0-0-0" />
                                    <TreeNode title="leaf" key="0-0-0-1" />
                                </TreeNode>
                                <TreeNode title="parent 1-1" key="0-0-1">
                                    <TreeNode title={<span style={{ color: '#08c' }}>sss</span>} key="0-0-1-0" />
                                </TreeNode>
                            </TreeNode>
                        </Tree>
                    </Col>
                    <Col span="6">   {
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
        'currentUser',
        'error',
        'lang',
        'groups',
    ],
    actionProps: [
        'clearError',
        'listGroupsRequest',
    ]
});
