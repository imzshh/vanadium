/**
 * Created by benyue.liu on 2017/6/9.
 */
import React, { Component } from 'react';
import { Tree } from 'antd';
const TreeNode = Tree.TreeNode;

class CheckBoxTreeFormControl extends Component {
    render() {
        const { children, value, multiple } = this.props;
        return (
            <div className="v-report-tree">
                <Tree
                    defaultExpandAll={true}
                    multiple={multiple}
                    checkable={true}
                    checkedKeys={value || []}
                    selectedKeys={[]}
                    onCheck={this.handleSelectedValues.bind(this)}
                >
                    {children &&
                        children.map((item) => {
                            return <TreeNode title={item.name} key={item.value} />;
                        })}
                </Tree>
            </div>
        );
    }

    shouldComponentUpdate(nextProps, nextState) {
        const { value, disabled } = this.props;
        return nextProps.value != value || nextProps.disabled != disabled;
    }

    handleSelectedValues(keys) {
        const { onChange } = this.props;
        onChange && onChange(keys);
    }
}

module.exports = CheckBoxTreeFormControl;
