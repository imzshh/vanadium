/**
 * Created by benyue.liu on 2016/10/11.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as permissionsApi from '../apis/partsPermissionsApi';
import {Menu,Button,Tree,Form,Select,Input,message} from 'antd';
const Option = Select.Option;

class PartPermissionsPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            userId: null,
            searchValue: '',
            partPermissionList: null,
            selectedKeys: undefined
        }
    }

    render(){
        const {lang} = this.props;
        const {selectedKeys,partPermissionList,userId,searchValue} = this.state;
        const userList = [];
        const formItemLayout= {
            labelCol: { span: 5 },
            wrapperCol: { span: 18}
        };
        const formItemLayoutNotLabel= {
            wrapperCol: { span: 18,offset:5}
        };
        if(partPermissionList && partPermissionList.length){
            partPermissionList.forEach(permission => {
                let userItem = <Menu.Item key={permission.userId}>{permission.name}</Menu.Item>;
                if(searchValue){
                    let login = (permission.account).toUpperCase();
                    let valueUp = searchValue.toUpperCase();
                    if(login.indexOf(valueUp) == -1 && userId != permission.userId){
                        userItem = null;
                    }
                }
                if(userItem){
                    userList.push(userItem);
                }
            });
        }
        return (
            <div>
                <div className='v-permission-left-nav'>
                    <div className="v-permission-search-input">
                        <Input id="largeInput" size="large" placeholder={lang.query} value={searchValue} className="v-input-no-left-right-border"
                               onChange={this.handleSearchChanged.bind(this)}/>
                    </div>
                    <div className="v-user-list">
                        <Menu selectedKeys={[userId]} onSelect={this.handleSelectUser.bind(this)}>
                            {userList}
                        </Menu>
                    </div>
                </div>
                <div className='v-permission-list'>
                    <div className="v-only-form">
                        <Form horizontal>
                            <Form.Item {...formItemLayout} label={lang.PartPermission}>
                                <Select placeholder={lang.pleaseSelectPartPermission} value={selectedKeys} onChange={this.handlePermissionsChange.bind(this)}>
                                    <Option value="View">{lang.view}</Option>
                                    <Option value="Edit">{lang.edit}</Option>
                                    <Option value="Management">{lang.managements}</Option>
                                </Select>
                            </Form.Item>
                            <Form.Item {...formItemLayoutNotLabel}>
                                <Button type="primary" onClick={this.handleSaveUserPartPermissionsSet.bind(this)}>{lang.save}</Button>
                            </Form.Item>
                        </Form>
                    </div>
                </div>
            </div>
        )
    }

    componentDidMount(){
        this.isMountedFlag = true;
        const {partId} = this.props.params;
        this.getPartPermissions(partId);
    }

    componentWillReceiveProps(nextProps){
        const {partId} = nextProps.params;
        if(partId != this.props.params.partId){
            this.getPartPermissions(partId);
        }
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    handleSearchChanged(e){
        this.setState({
            searchValue: e.target.value
        });
    }

    handleSelectUser(data){
        const {partPermissionList} = this.state;
        let permissions = [],keys = undefined;
        if(partPermissionList && partPermissionList.length){
            partPermissionList.forEach(item => {
                if(item.userId == data.key){
                    permissions = item.permissions
                }
            });
        }
        if(permissions && permissions.length){
            permissions.forEach(permission => {
                if(permission.permission == 1){
                    keys = permission.functionCode;
                }
            });
        }
        this.setState({
            userId: data.key,
            selectedKeys: keys
        });
    }

    handlePermissionsChange(keys){
        this.setState({
            selectedKeys: keys
        });
    }

    getPartPermissions(partId){
        if(!partId){
            return;
        }
        permissionsApi.listPartPermissions(partId).then(({request,body}) => {
            if(this.isMountedFlag){
                this.setState({
                    partPermissionList: body.partPermissionList
                });
            }
        }).catch(err => {
            this.props.setError(err);
        });
    }

    handleSaveUserPartPermissionsSet(){
        const {params,lang} = this.props;
        const {userId,selectedKeys} = this.state;
        if(!params.partId || !userId){
            return;
        }
        const permissions = [];
        if(selectedKeys && selectedKeys.length){
            selectedKeys.forEach(key => {
                const permissionObj = {
                    assigneeId: parseInt(userId,10),
                    assigneeType: "user",
                    functionCode: key,
                    permission: 1,
                    resourceId: parseInt(params.partId,10),
                    resourceType: "model"
                };
                permissions.push(permissionObj);
            });
        }
        const options = {
            modelId: parseInt(params.partId,10),
            userId: parseInt(userId,10),
            permissions: permissions
        };
        this.saveSelectedUserPartPermissionsSet(options);
    }

    saveSelectedUserPartPermissionsSet(options){
        const {lang,params} = this.props;
        permissionsApi.editPartPermissions(options).then(({request,body}) => {
            if(this.isMountedFlag){
                message.success(lang.editSuccessfully);
            }
        }).then(() => {
            this.getPartPermissions(params.partId);
        }).catch(err => {
            this.props.setError(err);
        });
    }
}

export default reduxUtility.connectComponent({
    component: PartPermissionsPage,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});