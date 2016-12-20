/**
 * Created by benyue.liu on 2016/10/11.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as permissionsApi from '../apis/partsPermissionsApi';
import {Menu,Button,Table,Select,Tree,message} from 'antd';
const Option = Select.Option;
const TreeNode = Tree.TreeNode;

class BatchPartPermissionsPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            selectedPermissionsKey: undefined,
            selectedPartsKeys: [],
            selectedUsersKeys: []
        }
    }

    render(){
        const {lang,groups,users} = this.props;
        const {selectedPermissionsKey,selectedPartsKeys,selectedUsersKeys} = this.state;
        if (!groups || !groups.count()) {
            return null;
        }
        if (!users || !users.count()) {
            return null;
        }
        const loopGroupsTree = groups => {
            let groupsTree = [];
            groups.map((group) => {
                const subGroups = group.get('subGroups');
                const key = group.get('type') + '_'+ group.get('id');
                let treeHtml = <TreeNode key={key} title={group.get('code')} />;
                if (subGroups) {
                    treeHtml = <TreeNode key={key} title={group.get('code')}>
                            {loopGroupsTree(subGroups)}
                        </TreeNode>;
                }
                groupsTree.push(treeHtml);
            });
            return groupsTree;
        };
        const columns = [{
            title: lang.userName,
            dataIndex: 'login'
        }];
        const dataSource = [];
        users.map(user => {
            const item = {
                key: user.get('id'),
                login: user.get('account')
            };
            dataSource.push(item);
        });
        const tableStyle = {
            height: 'calc(100vh - 169px)',
            minHeight: 200
        };
        const rowSelection = {
            selectedRowKeys: selectedUsersKeys,
            onChange: this.handleSelectUsersChange.bind(this)
        };
        return (
            <div>
                <div className="v-permission-btn">
                    <div className="v-toolbar" style={{marginLeft: '8px'}}>
                        <Button onClick={this.handleSavePartPermissionsSet.bind(this)}>{lang.save}</Button>
                    </div>
                </div>
                <div className="v-batch-list-content">
                    <div className='v-batch-part-tree'>
                        <div>
                            {lang.part}
                        </div>
                        <Tree checkable multiple defaultExpandAll
                              onCheck={this.handlePartsTreeCheck.bind(this)} checkedKeys={selectedPartsKeys}>
                            {loopGroupsTree(groups)}
                        </Tree>
                    </div>
                    <div className="v-batch-user-table">
                        <Table rowSelection={rowSelection} bodyStyle={tableStyle} dataSource={dataSource} columns={columns} size='middle' scroll={{x:false,y:true}} pagination={false}>

                        </Table>
                    </div>
                    <div className='v-batch-permission-tree'>
                        <div>
                            {lang.permission}
                        </div>
                        <Select placeholder={lang.pleaseSelectPartPermission} value={selectedPermissionsKey} onChange={this.handlePermissionsChange.bind(this)} style={{width: 280,marginTop:10}}>
                            <Option value="View">{lang.view}</Option>
                            <Option value="Edit">{lang.edit}</Option>
                            <Option value="Management">{lang.managements}</Option>
                        </Select>
                    </div>
                </div>
            </div>
        )
    }

    componentDidMount(){
        this.isMountedFlag = true;
        const {groups,listGroupsRequest,users,userListDataRequest} = this.props;
        if(!groups.count()){
            listGroupsRequest();
        }
        if(!users.count()){
            userListDataRequest();
        }
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    handleSelectUsersChange(keys){
        this.setState({
            selectedUsersKeys: keys
        });
    }

    handlePartsTreeCheck(keys){
        this.setState({
            selectedPartsKeys: keys
        });
    }

    handlePermissionsChange(key){
        this.setState({
            selectedPermissionsKey: key
        });
    }

    handleSavePartPermissionsSet(){
        const {lang,setError} = this.props;
        const {selectedPermissionsKey,selectedPartsKeys,selectedUsersKeys} = this.state;
        if(!selectedPartsKeys.length || !selectedUsersKeys.length || !selectedPermissionsKey){
            return;
        }
        const permissions = [],partKeys = [];
        selectedPartsKeys.forEach(partKey => {
            const key = partKey.split('_');
            if(key[0] == 'part'){
                partKeys.push(key[1]);
            }
        });
        partKeys.forEach(partId => {
            selectedUsersKeys.forEach(userId => {
                const permissionObj = {
                    assigneeId: parseInt(userId,10),
                    assigneeType: "user",
                    functionCode: selectedPermissionsKey,
                    permission: 1,
                    resourceId: parseInt(partId,10),
                    resourceType: "model"
                };
                permissions.push(permissionObj);
            });
        });
        const options = {
            permissions: permissions
        };
        permissionsApi.addPartPermissions(options).then(({request,body}) => {
            if(this.isMountedFlag){
                message.success(lang.addSuccessfully);
            }
        }).catch(err => {
            setError(err);
        });
    }
}

export default reduxUtility.connectComponent({
    component: BatchPartPermissionsPage,
    stateProps: [
        'lang',
        'groups',
        'users'
    ],
    actionProps: [
        'setError',
        'listGroupsRequest',
        'userListDataRequest'
    ]
});