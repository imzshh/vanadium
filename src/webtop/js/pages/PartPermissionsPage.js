/**
 * Created by benyue.liu on 2016/10/11.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as permissionsApi from '../apis/partsPermissionsApi';
import {partPermissionsTree} from '../tree/partPermissionsTree';
import PartPermissionsTree from '../components/PartPermissionsTree';
import {Menu,Button,Tree,Input,message} from 'antd';

class PartPermissionsPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            userId: null,
            searchValue: '',
            partPermissionList: null,
            selectedKeys: []
        }
    }

    render(){
        const {lang} = this.props;
        const {selectedKeys,partPermissionList,userId,searchValue} = this.state;
        const userList = [];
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
                    <div className="v-permission-btn">
                        <div className="v-toolbar" style={{marginLeft: '10px'}}>
                            <Button onClick={this.handleSaveUserPartPermissionsSet.bind(this)}>{lang.save}</Button>
                        </div>
                    </div>
                    <div className="v-permission-tree">
                        <PartPermissionsTree data={partPermissionsTree} selectedKeys={selectedKeys} onChange={this.handlePermissionsChange.bind(this)}>

                        </PartPermissionsTree>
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
        let permissions = [],keys = [];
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
                    keys.push(permission.functionCode);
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