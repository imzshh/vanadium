/**
 * Created by benyue.liu on 2016/10/11.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtopUtility from '../utilities/webtopUtility';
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
        const {lang,partGroups,parts,users} = this.props;
        const {selectedPermissionsKeys,selectedPartsKeys,selectedUsersKeys} = this.state;
        if (!users || !users.count()) {
            return null;
        }
        const partsTree = [],partInGroup = [];
        const {partObj} = webtopUtility.getPartPermissionsByPartId(parts);
        partGroups && partGroups.forEach(group => {
            const subItems = group.get('subItems');
            const partOption = [];
            subItems && subItems.forEach(item => {
                const itemId = item.get('id');
                partInGroup.push(itemId);
                const key = 'part_'+ itemId;
                const currentPart = partObj[key];
                currentPart && partOption.push(<TreeNode key={key} title={currentPart.name} />);
            });
            if(partOption.length){
                partsTree.push(<TreeNode key={'group_' + group.get('id')} title={group.get('name')}>{partOption}</TreeNode>);
            }
        });
        const partOutGroup = [];
        parts && parts.forEach(part => {
            if(partInGroup.indexOf(part.get('id')) == -1){
                const key = 'part_'+ part.get('id');
                partOutGroup.push(<TreeNode key={key} title={part.get('name')} />);
            }
        });
        if(partOutGroup.length){
            partsTree.push(<TreeNode key={'no-group'} title={lang.noGroup}>{partOutGroup}</TreeNode>);
        }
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
                            {partsTree}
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
        const {partGroups,parts,listPartsRequest,users,userListDataRequest} = this.props;
        if(!partGroups || !partGroups.count() || !parts || !parts.count()){
            listPartsRequest();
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
                selectedPermissionsKeys && selectedPermissionsKeys.forEach(permission => {
                    const permissionObj = {
                        assigneeId: parseInt(userId,10),
                        assigneeType: "user",
                        functionCode: permission,
                        permission: 1,
                        resourceId: parseInt(partId,10),
                        resourceType: "model"
                    };
                    permissions.push(permissionObj);
                });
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
        'partGroups',
        'parts',
        'users'
    ],
    actionProps: [
        'setError',
        'listPartsRequest',
        'userListDataRequest'
    ]
});