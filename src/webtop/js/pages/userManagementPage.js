/**
 * Created by benyue.liu on 2016/4/22.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Button,Row,Col,Form,Input,Menu,Tree,Select,Collapse,message,Modal} from 'antd';
import {delUser,addOneUser,editUser,editUserPwd} from '../apis/userManagementApi';
import {getAppointUserPermissions,editAppointUserPermissionsSubmit} from '../apis/permissionsApi';
import {permissionsTree} from '../tree/permissionsTree';

const createForm = Form.create;
const FormItem = Form.Item;
const MenuItem = Menu.Item;
const TreeNode = Tree.TreeNode;
const Option = Select.Option;
const Panel = Collapse.Panel;

/**
 *  用户管理页面的表单填写区
 */
class UserManagementForm extends Component {
    render(){
        const {lang,userListData,departmentsList} = this.props;
        const { getFieldProps } = this.props.form;
        let inputDisable = this.state.inputDisable;
        const formCss = {
            marginTop:'1em',
            boder:'0.2em solid red'
        };
        const buttonCss = {
            marginTop:'1em'
        };
        const userListCss = {
            marginTop:'1em',
            height:'10em'
        };
        const formItemLayout = {
            labelCol: { span: 7 },
            wrapperCol: { span: 16,offset:1 }
        };
        let loginUserName,loginPassword,userName,userEmail,userMobilePhone,departments,optionsHtml=[],departmentId = '';
        if(departmentsList){
            optionsHtml.push(<Option key="" value="">无部门</Option>);
            departmentsList.forEach((item) => {
                let optHtml = <Option key={item.id} value={item.id}>{item.name}</Option>;
                optionsHtml.push(optHtml);
            });
            if(userListData&&inputDisable){
                console.log(userListData);
                let listId = this.state.userId;
                userListData.forEach((item) => {
                    if(listId == item.id){
                        loginUserName = getFieldProps('loginUserName', {
                            rules: [
                                { required: true, message: '登陆名称不能为空' }
                            ],
                            initialValue:item.login
                        });
                        loginPassword = getFieldProps('loginPassword', {
                            initialValue:''
                        });
                        userName = getFieldProps('userName', {
                            rules: [
                                { required: true, message: '用户名称不能为空' }
                            ],
                            initialValue:item.name
                        });
                        userEmail = getFieldProps('userEmail', {
                            initialValue:item.email
                        });
                        userMobilePhone = getFieldProps('userMobilePhone', {
                            initialValue:item.mobile
                        });
                        if(item.departmentId){
                            console.log(item.departmentId);
                            departmentId = item.departmentId;
                        }
                        departments = getFieldProps('departments', {
                            initialValue:departmentId
                        });
                        return null;
                    }
                });
            }else{
                loginUserName = getFieldProps('loginUserName', {
                    rules: [
                        { required: true, message: '登陆名称不能为空' }
                    ],
                    initialValue:''
                });
                loginPassword = getFieldProps('loginPassword', {
                    initialValue:''
                });
                userName = getFieldProps('userName', {
                    rules: [
                        { required: true, message: '用户名称不能为空' }
                    ],
                    initialValue:''
                });
                userEmail = getFieldProps('userEmail', {
                    initialValue:''
                });
                userMobilePhone = getFieldProps('userMobilePhone', {
                    initialValue:''
                });
                departments = getFieldProps('departments', {
                    initialValue:''
                });
            }
        }
        const loopMenu = data => data.map((item) => {
            return <MenuItem key={item.id}>{item.name}</MenuItem>;
        });
        const loopTree = data => data.map((item) => {
            let tit = 'menuItem' + item.key;
            if (item.children) {
                return (
                    <TreeNode key={item.key} title={lang[tit]}>
                        {loopTree(item.children)}
                    </TreeNode>
                );
            }
            return <TreeNode key={item.key} title={lang[tit]} />;
        });
        return (
            <div>
                <Row type="flex" justify="start" style={buttonCss}>
                    <Col span='2'>
                        <Button type="primary" onClick={this.handlerAddClick.bind(this)}>{lang.add}</Button>
                    </Col>
                    <Col span='2'>
                        <Button type="primary" onClick={this.handlerResetPwdClick.bind(this)}>{lang.changePassword}</Button>
                        <Modal title={lang.setPassword} visible={this.state.setPwdVisible}
                               onOk={this.handlerResetPwdSureClick.bind(this)} onCancel={this.handlerResetPwdCancel.bind(this)}>
                            <Row type="flex" justify="center">
                                <Col span='4'>{lang.newPassword}</Col>
                                <Col span='12'><Input type="password" value={this.state.newPassword} onChange={this.handlerChangeNewPwd.bind(this)}/></Col>
                            </Row>
                            <Row type="flex" justify="center" style={{marginTop:'0.5em'}}>
                                <Col span='4'>{lang.confirmPassword}</Col>
                                <Col span='12'><Input type="password" value={this.state.rePassword} onChange={this.handlerChangeRePwd.bind(this)}/></Col>
                            </Row>
                        </Modal>
                    </Col>
                    <Col span='2'>
                        <Button type="primary" onClick={this.handlerDelClick.bind(this)}>{lang.delete}</Button>
                        <Modal title={lang.confirm} visible={this.state.delVisible}
                               onOk={this.handlerDelSureClick.bind(this)} onCancel={this.handleDelCancel.bind(this)}>
                            <p>{lang.confirmDelUser}</p>
                        </Modal>
                    </Col>
                </Row>
                <Row type="flex" justify="start" style={userListCss}>
                    <Col span='2'>
                        <Collapse defaultActiveKey={['1']}  >
                            <Panel header={lang.usersList} key="1">
                                <Menu selectedKeys={[this.state.current]} style={{width:300}} onClick={this.handlerSelect.bind(this)}>
                                    {loopMenu(userListData)}
                                </Menu>
                            </Panel>
                        </Collapse>
                    </Col>
                    <Col span='6'>
                        <Form method='post' horizontal style={formCss} form={this.props.form}>
                            <FormItem {...formItemLayout} label={lang.loginUName}>
                                <Input type="text" {...loginUserName} disabled={inputDisable}/>
                            </FormItem>
                            <FormItem {...formItemLayout} label={lang.loginPassword}>
                                <Input type="password" {...loginPassword} disabled={inputDisable}/>
                            </FormItem>
                            <FormItem {...formItemLayout} label={lang.userName}>
                                <Input type="text" {...userName}/>
                            </FormItem>
                            <FormItem {...formItemLayout} label={lang.userEmail}>
                                <Input type="text" {...userEmail}/>
                            </FormItem>
                            <FormItem {...formItemLayout} label={lang.userMobilePhone}>
                                <Input type="text" {...userMobilePhone}/>
                            </FormItem>
                            <FormItem {...formItemLayout} label={lang.department}>
                                <Select {...departments}>
                                    {optionsHtml}
                                </Select>
                            </FormItem>
                            <Row type="flex" justify="end">
                                <Col span='20'>
                                    <Collapse defaultActiveKey={['1']}>
                                        <Panel header={lang.jurisdiction} key="1">
                                            <Tree checkable multiple={this.state.multiple} defaultExpandAll
                                                  onExpand={this.onExpand.bind(this)}
                                                  onCheck={this.onCheck.bind(this)} checkedKeys={this.state.checkedKeys}
                                                  onSelect={this.onSelect.bind(this)} selectedKeys={this.state.selectedKeys}>
                                                {loopTree(permissionsTree)}
                                            </Tree>
                                        </Panel>
                                    </Collapse>
                                </Col>
                            </Row>
                            <Row type="flex" justify="center" style={{marginTop:'2em'}}>
                                <Button onClick={this.handlerFormSave.bind(this)}>{lang.save}</Button>
                            </Row>
                        </Form>
                    </Col>
                </Row>
            </div>
        )
    }
    constructor(props){
        super(props);
        this.state = {
            checkedKeys: [],
            selectedKeys: [],
            userId:'',
            current:'',
            multiple:true,
            rePassword:'',
            newPassword:'',
            permissionsObj:null,
            inputDisable:true,
            delVisible:false,
            setPwdVisible:false
        }
    }
    componentWillMount() {
        let {userListData} = this.props;
        let strCurrent = '' + userListData[0].id;
        this.setState({
            userId:userListData[0].id,
            current:strCurrent
        });
        this.handlerGetUserPermissions(userListData[0].id);
    }

    handlerFormSave(){
        let formObj = this.props.form;
        let userId = this.state.userId;
        let flag = this.state.inputDisable;
        let formOptions = {
            login:formObj.getFieldValue("loginUserName"),
            password:formObj.getFieldValue("loginPassword"),
            name:formObj.getFieldValue("userName"),
            email:formObj.getFieldValue("userEmail"),
            mobile:formObj.getFieldValue("userMobilePhone"),
            departmentId :formObj.getFieldValue("departments")
        };
        if(flag){
            editUser(userId,formOptions).then(({response, body}) => {
                message.success('修改成功');
            }).then(() => {
                this.permissionsTreeSave(userId);
            }).then(() => {
                this.props.userListDataRequest();
            }).catch(err => {
                message.error('修改失败');
                console.log(err);
            });
        }else{
            addOneUser(formOptions).then(({response, body}) => {
                userId = body.userId;
                message.success('添加成功');
            }).then(() => {
                this.permissionsTreeSave(userId);
            }).then(() => {
                this.props.userListDataRequest();
            }).then(() => {
                let strCurrent = '' + userId;
                this.setState({
                    userId:userId,
                    current:strCurrent,
                    inputDisable:true
                });
            }).catch(err => {
                message.error('添加失败');
                console.log(err);
            });
        }
    }
    permissionsTreeSave(userId){
        let permissions = [];
        let checkedKeys = this.state.checkedKeys;
        if(checkedKeys.length>0){
            checkedKeys.forEach((item) => {
                let permissionsObj = {
                    assigneeId:userId,
                    assigneeType:'user',
                    functionCode:item,
                    permission:1,
                    resourceId:0,
                    resourceType:'system'
                };
                permissions.push(permissionsObj);
            });
        }
        let options = {
            userId:userId,
            permissions:permissions
        };
        editAppointUserPermissionsSubmit(options).then(({response, body}) => {
            //message.success('操作成功');
        }).catch( err => {
            message.error('操作失败');
            console.log(err);
        });
    }

    handlerSelect(e){
        this.setState({
            userId:e.key,
            current:'' + e.key,
            inputDisable:true
        });
        this.handlerGetUserPermissions(e.key);
    }

    handlerDelClick(){
        let userId = this.state.userId;
        if(userId){
            this.setState({
                delVisible:true
            });
        }else{
            message.error('请选择要删除的用户');
        }
    }

    handleDelCancel(){
        this.setState({
            delVisible:false
        });
    }

    handlerDelSureClick(){
        let userId = this.state.userId;
        delUser(userId).then(({response, body}) => {
            this.setState({
                userId:'',
                delVisible:false
            });
            message.success('删除成功');
        }).then(() => {
            this.props.userListDataRequest();
        }).then(() => {
            let {userListData} = this.props;
            let strCurrent = '' + userListData[0].id;
            this.setState({
                userId:userListData[0].id,
                current:strCurrent
            });
            this.handlerGetUserPermissions(userListData[0].id);
        }).catch(err => {
            message.error('删除失败');
            this.setState({
                delVisible:false
            });
            console.log(err);
        });
    }
    handlerGetUserPermissions(userId){
        getAppointUserPermissions(userId).then(({response, body}) => {
            const permissions = body.permissions;
            let permissionsList = [];
            if(permissions){
                permissions.forEach((item) => {
                    permissionsList.push(item.functionCode);
                })
            }
            this.setState({
                checkedKeys:permissionsList ,
                selectedKeys: permissionsList,
                permissionsObj:permissions[0]
            });
        }).catch( err => {
            console.log(err);
        });
    }

    handlerAddClick(){
        this.setState({
            current:'',
            userId:'',
            checkedKeys:[] ,
            selectedKeys: [],
            inputDisable:false
        });
    }
    handlerChangeNewPwd(e){
        this.setState({
            newPassword:e.target.value
        });
    }
    handlerChangeRePwd(e){
        this.setState({
            rePassword:e.target.value
        });
    }
    handlerResetPwdSureClick(){
        let userId = this.state.userId;
        let newPwd = this.state.newPassword;
        let rePwd = this.state.rePassword;
        if(newPwd !== rePwd){
            Modal.error({
                title: '提示信息',
                content: '两次密码输入不一致'
            });
            return null;
        }
        editUserPwd(userId,rePwd).then(({response, body}) => {
            this.setState({
                setPwdVisible:false
            });
            message.success('重置密码成功');
        }).catch(err => {
            message.error('重置密码失败');
            console.log(err);
        });
    }
    handlerResetPwdCancel(){
        this.setState({
            setPwdVisible:false
        });
    }
    handlerResetPwdClick(){
        this.setState({
            setPwdVisible:true
        });
    }
    onExpand(treeNode, expand, expandedKeys) {
        const index = expandedKeys.indexOf(treeNode.props.eventKey);
        if (expand) {
            if (index > -1) {
                expandedKeys.splice(index, 1);
            }
        } else {
            if (index === -1) {
                expandedKeys.push(treeNode.props.eventKey);
            }
        }
        this.setState({ expandedKeys });
    }
    onCheck(checkedKeys) {
        this.setState({
            checkedKeys:checkedKeys,
            selectedKeys:checkedKeys
        });
    }
    onSelect(selectedKeys, info) {
        this.setState({
            selectedKeys:selectedKeys,
            checkedKeys:selectedKeys
        });
    }
}

UserManagementForm = createForm()(UserManagementForm);

class UserManagementPage extends Component {
    render(){
        const {lang,userListData,departmentsList,userListDataRequest} = this.props;
        if(userListData.length==0||departmentsList.length==0){
            return null;
        }

        return (
            <div className="">
                <h2>{lang.userManagement}</h2>
                <UserManagementForm lang={lang} userListDataRequest={userListDataRequest} userListData={userListData} departmentsList={departmentsList}/>
            </div>
        )
    }

    componentWillMount() {
        this.props.userListDataRequest();
        this.props.departmentsListRequest();
    }

}

UserManagementPage.contextTypes = {
    history: PropTypes.object.isRequired
};


export default reduxUtility.connectComponent({
    component: UserManagementPage,
    stateProps: [
        'lang',
        'userListData',
        'departmentsList'
    ],
    actionProps: [
        'clearError',
        'userListDataRequest',
        'departmentsListRequest'
    ]
});