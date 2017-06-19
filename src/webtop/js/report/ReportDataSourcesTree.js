/**
 * Created by benyue.liu on 2017/5/27.
 */
import React, {Component} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Tree,Icon,Form,Button} from 'antd';
const TreeNode = Tree.TreeNode;
import AddDataSourceFormModal from './AddDataSourceFormModal';

class ReportDataSourcesTree extends Component {

    constructor(props){
        super(props);
        this.state = {
            addDataSourceModalVisible: false,
            AddDataSourceFormModal: Form.create()(AddDataSourceFormModal)
        };
    }

    render(){
        const {selectedKey,options} = this.props;
        const {addDataSourceModalVisible,AddDataSourceFormModal} = this.state;
        const dataSourceNodes = [];
        options && Object.keys(options).forEach(key => {
            const dataSource = options[key];
            dataSourceNodes.push(<TreeNode key={key} title={dataSource.name} />);
        });
        return (
            <div>
                <Tree showLine={true} defaultExpandAll={true} selectedKeys={[selectedKey]}
                      onSelect={this.handleSelectTreeNode.bind(this)}>
                    {dataSourceNodes}
                    <TreeNode key="add_dataSource" title={<Button type="dashed" style={{width: 250,height: 25}}><Icon type="plus"/></Button>} />
                </Tree>
                <AddDataSourceFormModal visible={addDataSourceModalVisible} dataSources={options} onSure={this.handleSureAddDataSource.bind(this)}
                                        onCancel={this.handleCancelModal.bind(this)}/>
            </div>
        )
    }

    handleSelectTreeNode(keys) {
        if(keys[0] == "add_dataSource"){
            this.setState({
                addDataSourceModalVisible: true,
                AddDataSourceFormModal: Form.create()(AddDataSourceFormModal)
            });
        }else{
            const {onSelect} = this.props;
            onSelect && onSelect(keys[0],"dataSource");
        }
    }

    handleSureAddDataSource(dataSource){
        this.setState({
            addDataSourceModalVisible: false
        },() => {
            const {onAddDataSource} = this.props;
            onAddDataSource && onAddDataSource(dataSource);
        });
    }

    handleCancelModal(){
        this.setState({
            addDataSourceModalVisible: false
        });
    }
}

export default reduxUtility.connectComponent({
    component: ReportDataSourcesTree,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});