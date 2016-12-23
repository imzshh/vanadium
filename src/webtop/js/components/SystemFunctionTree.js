// 系统功能树

import React, {Component} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtopUtility from '../utilities/webtopUtility';
import {Tree} from 'antd';
import {permissionsTree} from '../tree/permissionsTree';

const TreeNode = Tree.TreeNode;

class SystemFunctionTree extends Component {
    render() {
        const {lang,appState} = this.props;
        const isLite = webtopUtility.isLiteApp(appState);

        const loopTree = data => {
            let treeNodeList = [];
            data.forEach(item => {
                let title = 'menuItem' + item.key;
                let isHidePermissions = item.key == "PartSummaryReport" || item.key == "DeviceView" || item.key == "ContinuousImprovement" || item.key == "OnlineUserManagement";
                if(isLite && isHidePermissions){
                    return;
                }
                if (item.children) {
                    treeNodeList.push(
                        <TreeNode key={item.key} title={lang[title]}>
                            {loopTree(item.children)}
                        </TreeNode>
                    );
                }
                else {
                    treeNodeList.push(<TreeNode key={item.key} title={lang[title]} />);
                }
            });
            return treeNodeList;
        };

        return (
            <Tree checkable multiple defaultExpandAll
                  onCheck={this.handleTreeCheck.bind(this)} checkedKeys={this.props.selectedKeys}>
                {loopTree(permissionsTree)}
            </Tree>
        )
    }

    handleTreeCheck(selectedKeys) {
        const {onSelectedKeysChange} = this.props;
        if (onSelectedKeysChange) {
            onSelectedKeysChange(selectedKeys)
        }
    }
}

export default reduxUtility.connectComponent({
    component: SystemFunctionTree,
    stateProps: [
        'lang',
        'appState'
    ],
    actionProps: [
    ]
});
