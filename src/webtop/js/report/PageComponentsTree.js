/**
 * Created by benyue.liu on 2017/5/27.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Tree,Icon,Button} from 'antd';
const TreeNode = Tree.TreeNode;

class PageComponentsTree extends Component {

    render(){
        const {selectedKey,options,reportAttributes} = this.props;
        const reportNodes = [];
        const pageNodes = [];
        const componentNodes = [];
        const {components,id} = options || {};
        components && Object.keys(components).forEach((componentKey,index) => {
            const component = components[componentKey];
            componentNodes.push(<TreeNode key={componentKey} title={component.id} />);
        });
        if(id){
            pageNodes.push(<TreeNode key="current_page" title="Page">{componentNodes}</TreeNode>);
        }
        if(reportAttributes){
            reportNodes.push(<TreeNode key="report_one" title="Report">{pageNodes}</TreeNode>);
        }
        return (
            <Tree showLine={true} defaultExpandedKeys={['report_one','current_page']} selectedKeys={[selectedKey]}
                  onSelect={this.handleSelectTreeNode.bind(this)}>
                {reportNodes}
            </Tree>
        )
    }

    handleSelectTreeNode(keys) {
        const {onSelect} = this.props;
        onSelect && onSelect(keys[0]);
    }
}

export default reduxUtility.connectComponent({
    component: PageComponentsTree,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});