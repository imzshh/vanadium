/**
 * Created by benyue.liu on 2017/5/27.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import { Tree, Icon, Form, Tooltip, Button } from 'antd';
const TreeNode = Tree.TreeNode;
import AddDataSourceFormModal from './AddDataSourceFormModal';
import FontAwesome from 'FontAwesome';

class ReportDataSourcesTree extends Component {
    constructor(props) {
        super(props);
        this.state = {
            addDataSourceModalVisible: false,
            AddDataSourceFormModal: Form.create()(AddDataSourceFormModal),
        };
    }

    render() {
        const { selectedKey, options, lang, deleteBtn, addBtn } = this.props;
        const { addDataSourceModalVisible, AddDataSourceFormModal } = this.state;

        return (
            <div>
                <ul className="v-data-source-menu">
                    {options &&
                        Object.keys(options).map((key) => {
                            const dataSource = options[key];
                            const className =
                                selectedKey == key ? 'v-data-source-item-content v-data-source-item-content-selected' : 'v-data-source-item-content';
                            return (
                                <li className="v-data-source-item" key={key}>
                                    {deleteBtn && (
                                        <div className="v-data-source-delete-btn">
                                            <Tooltip placement="top" title={lang.delete}>
                                                <span onClick={(e) => this.handleDeleteDataSource(e, key, dataSource.name)}>
                                                    <FontAwesome type="trash-o" />
                                                </span>
                                            </Tooltip>
                                        </div>
                                    )}
                                    <div className={className} onClick={() => this.handleSelectTreeNode(key)}>
                                        {dataSource.name}
                                    </div>
                                </li>
                            );
                        })}
                </ul>
                {addBtn && (
                    <div className="v-data-source-add-btn">
                        <Button type="dashed" style={{ width: '100%' }} onClick={this.handleAddDataSource.bind(this)}>
                            <Icon type="plus" />
                            {lang.addDataSource}
                        </Button>
                    </div>
                )}
                <AddDataSourceFormModal
                    visible={addDataSourceModalVisible}
                    dataSources={options}
                    onSure={this.handleSureAddDataSource.bind(this)}
                    onCancel={this.handleCancelModal.bind(this)}
                />
            </div>
        );
    }

    handleDeleteDataSource(e, key, name) {
        e = e || window.event;
        e.stopPropagation();
        const { onDeleteNode } = this.props;
        onDeleteNode && onDeleteNode(key, name);
    }

    handleSelectTreeNode(key) {
        const { onSelect } = this.props;
        onSelect && onSelect(key, 'dataSource');
    }

    handleAddDataSource() {
        this.setState({
            addDataSourceModalVisible: true,
            AddDataSourceFormModal: Form.create()(AddDataSourceFormModal),
        });
    }

    handleSureAddDataSource(dataSource) {
        this.setState(
            {
                addDataSourceModalVisible: false,
            },
            () => {
                const { onAddDataSource } = this.props;
                onAddDataSource && onAddDataSource(dataSource);
            },
        );
    }

    handleCancelModal() {
        this.setState({
            addDataSourceModalVisible: false,
        });
    }
}

export default reduxUtility.connectComponent({
    component: ReportDataSourcesTree,
    stateProps: ['lang'],
    actionProps: [],
});
