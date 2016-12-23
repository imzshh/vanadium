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
            selectedPermissionsKeys: [],
            selectedPartsKeys: [],
            selectedUsersKeys: []
        }
    }

    render(){
        const {lang,groups,users} = this.props;
        const {selectedPermissionsKeys,selectedPartsKeys,selectedUsersKeys} = this.state;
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
                        <Tree checkable multiple value={selectedPermissionsKeys} onCheck={this.handlePermissionsChange.bind(this)} selectedKeys={[]}>
                            <TreeNode key="View" title={lang.view}/>
                            <TreeNode key="EventManagement" title={lang.eventManagement}/>
                            <TreeNode key="TemplateManagement" title={lang.templateManagement}/>
                            <TreeNode key="DimensionManagement" title={lang.monitoringManagement}/>
                            <TreeNode key="SampleManagement" title={lang.sampleManagement}/>
                            <TreeNode key="AlarmSet" title={lang.alarmSetting}/>
                            <TreeNode key="PermissionSet" title={lang.permissionSet}/>
                        </Tree>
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

    handlePermissionsChange(keys){
        if(keys && keys.length && keys.indexOf("View") == -1){
            keys.push("View");
        }
        this.setState({
            selectedPermissionsKeys: keys
        });
    }

    handleSavePartPermissionsSet(){
        const {lang,setError} = this.props;
        const {selectedPermissionsKeys,selectedPartsKeys,selectedUsersKeys} = this.state;
        if(!selectedPartsKeys.length || !selectedUsersKeys.length || !selectedPermissionsKeys.length){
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
                    functionCode: selectedPermissionsKeys,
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