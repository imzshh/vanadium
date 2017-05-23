/**
 * Created by benyue.liu on 2017/5/22.
 */
import React, {Component, PropTypes} from 'react';
import {Tree} from 'antd';
const TreeNode = Tree.TreeNode;

class VCheckBox extends Component {

    render(){
        const {options,value} = this.props;
        let treeNodes = [];
        if(!options || !options.length){
            return null;
        }
        options && options.forEach(item => {
            const {name,value} = item;
            treeNodes.push(<TreeNode title={name} key={value}/>);
        });
        return (
            <div className="v-report-tree">
                <Tree defaultExpandAll={true} multiple={true} checkable={true} checkedKeys={value || []} selectedKeys={[]}
                      onCheck={this.handleGetSelectedValues.bind(this)}>
                    {treeNodes}
                </Tree>
            </div>
        )
    }

    handleGetSelectedValues(keys){
        const {onChange} = this.props;
        onChange(keys);
    }
}

module.exports = VCheckBox;