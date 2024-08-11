/**
 * Created by benyue.liu on 2016/10/11.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import { Tree } from 'antd';

const TreeNode = Tree.TreeNode;

class PartPermissionsTree extends Component {
    render() {
        const { lang, data, selectedKeys } = this.props;

        const loopTree = (data) =>
            data.map((item) => {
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
            <Tree checkable multiple defaultExpandAll onCheck={this.handleTreeCheck.bind(this)} checkedKeys={selectedKeys}>
                {loopTree(data)}
            </Tree>
        );
    }

    handleTreeCheck(selectedKeys) {
        const { onChange } = this.props;
        if (onChange) {
            onChange(selectedKeys);
        }
    }
}

export default reduxUtility.connectComponent({
    component: PartPermissionsTree,
    stateProps: ['lang'],
    actionProps: [],
});
