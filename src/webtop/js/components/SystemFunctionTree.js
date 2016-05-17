// 系统功能树

import React, {Component} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Tree} from 'antd';
import {permissionsTree} from '../tree/permissionsTree';

const TreeNode = Tree.TreeNode;

class SystemFunctionTree extends Component {
    render() {
        const {lang} = this.props;

        const loopTree = data => data.map((item) => {
            let title = 'menuItem' + item.key;
            if (item.children) {
                return (
                    <TreeNode key={item.key} title={lang[title]}>
                        {loopTree(item.children)}
                    </TreeNode>
                );
            }
            return <TreeNode key={item.key} title={lang[title]} />;
        });

        return (
            <Tree checkable multiple defaultExpandAll
                  onCheck={this.handleTreeCheck.bind(this)} checkedKeys={this.props.selectedKeys}>
                {loopTree(permissionsTree)}
            </Tree>
        )
    }

    handleTreeCheck(selectedKeys) {
        if (this.props.onSelectedKeysChange) {
            this.props.onSelectedKeysChange(selectedKeys)
        }
    }
}

export default reduxUtility.connectComponent({
    component: SystemFunctionTree,
    stateProps: [
        'lang',
    ],
    actionProps: [
    ]
});
