/**
 * Created by benyue.liu on 2016/4/22.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as objectUtility from '../utilities/objectUtility'
import {Button, Card, Row,Col,Form,Input,Menu, Table,Tree,Select,Collapse,message,Modal} from 'antd';
import {delUser,addOneUser,editUser,editUserPwd} from '../apis/userManagementApi';
import {getAppointUserPermissions,editAppointUserPermissionsSubmit} from '../apis/permissionApi';
import {permissionsTree} from '../tree/permissionsTree';
import VForm from '../components/VForm';
import SystemFunctionTree from '../components/SystemFunctionTree';

const createForm = Form.create;
const MenuItem = Menu.Item;
const Option = Select.Option;


// 用户表单
class UserForm extends Component {
    render() {
        const {lang, data} = this.props;
        console.log("rendering UserForm");

        let items = [
            {
                id: 'login',
                label: lang.loginName,
                required: true,
                rules: [
                    { required: true, message: '登陆名称不能为空' }
                ],
                controlPropsMapper: (controlProps, data) => {
                    controlProps.disabled = !!objectUtility.getValue(data, 'id');
                    return controlProps;
                },
            },
            {
                id: 'password',
                label: lang.loginPassword,
                controlPropsMapper: (controlProps, data) => {
                    controlProps.type = 'password';
                    controlProps.disabled = !!objectUtility.getValue(data, 'id');
                    return controlProps;
                },
            },
            {
                id: 'name',
                label: lang.userName,
                required: true,
                rules: [
                    { required: true, message: '用户名称不能为空' }
                ],
            },
            {
                id: 'email',
                label: lang.userEmail,
            },
            {
                id: 'mobile',
                label: lang.userMobilePhone,
            },
            {
                id: 'departmentId',
                label: lang.department,
                controlType: Select,
                controlChildren: this.getDepartmentsSelectOptions(),
                controlPropsMapper: (controlProps, data) => {
                    controlProps.value = controlProps.value || '';
                    controlProps.initialValue = controlProps.initialValue || '';
                    return controlProps;
                }
            },
            {
                id: 'permittedFunctionCodes',
                label: lang.permissions,
                controlType: SystemFunctionTree,
                valuePropName: 'selectedKeys',
                trigger: 'onSelectedKeysChange',
                controlValueMapper: (data) => {
                    let permittedFunctionCodes = [];
                    const systemPermissions = objectUtility.getValue(data, 'systemPermissions');
                    if (systemPermissions) {
                        systemPermissions.forEach(systemPermission => {
                            permittedFunctionCodes.push(objectUtility.getValue(systemPermission, 'functionCode'));
                        });
                    }
                    return permittedFunctionCodes;
                }
            },
        ];

        let actions = [
            <Button type="primary" htmlType="submit" key="save">{lang.save}</Button>
        ];

        return (
            <VForm items={items} actions={actions} data={data} onSubmitData={this.props.onSubmitData}>
            </VForm>
        )
    }

    getDepartmentsSelectOptions() {
        const {departments} = this.props;
        let options = [];
        options.push(<Option key="" value="">无部门</Option>);
        departments && departments.forEach((item) => {
            let optHtml = <Option key={item.id} value={item.id}>{item.name}</Option>;
            options.push(optHtml);
        });
        return options;
    }
}

class UserManagementPage extends Component {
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

    render(){
        const {lang, users, departmentsList} = this.props;
        let inputDisable = this.state.inputDisable;

        let userData = {};
        if (this.state.userId) {
            userData = users.getById(this.state.userId);
        }

        const loopMenu = data => data.map((item) => {
            return <MenuItem key={item.get('id')}>{item.get('name')}</MenuItem>;
        });

        return (
            <div>
                <div className="v-breadcrumb-bar">
                    {lang.userManagement}
                </div>
                <div className="v-toolbar">
                    <Button type="primary" onClick={this.handlerAddClick.bind(this)}>{lang.add}</Button>
                    <Button onClick={this.handlerResetPwdClick.bind(this)}>{lang.changePassword}</Button>
                    <Button onClick={this.handlerDelClick.bind(this)}>{lang.delete}</Button>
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
                    <Modal title={lang.confirm} visible={this.state.delVisible}
                           onOk={this.handlerDelSureClick.bind(this)} onCancel={this.handleDelCancel.bind(this)}>
                        <p>{lang.confirmDelUser}</p>
                    </Modal>
                </div>
                <Row type="flex" justify="start">
                    <Col span='8'>
                        <Menu selectedKeys={[this.state.current]} onClick={this.handlerSelect.bind(this)}>
                            {loopMenu(users)}
                        </Menu>
                    </Col>
                    <Col span='8'>
                        <div className="v-form-container-sm">
                            <UserForm lang={lang} data={userData} departments={departmentsList} onSubmitData={this.handleUserFormSubmitData.bind(this)} />
                        </div>
                    </Col>
                </Row>
            </div>
        )
    }

    componentWillMount() {
        this.props.userListDataRequest();
        this.props.departmentsListRequest();
    }

    componentWillUpdate(nextProps, nextState) {
        const user = nextProps.users.getById(nextState.userId);
        if (user && !user.get('systemPermissions')) {
            this.props.getUserSystemPermissionsRequest(nextState.userId);
        }
    }

    handleUserFormSubmitData(formData, originData) {
        let userId = this.state.userId;
        let flag = this.state.inputDisable;
        let formOptions = {
            login: formData.login,
            password: formData.password,
            name: formData.name,
            email: formData.email,
            mobile: formData.mobile,
            departmentId :formData.departmentId,
        };

        if(flag){
            editUser(userId,formOptions).then(({response, body}) => {
                message.success('修改成功');
            }).then(() => {
                this.saveSystemPermissionsOfUser(userId, formData.permittedFunctionCodes);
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
                this.saveSystemPermissionsOfUser(userId, formData.permittedFunctionCodes);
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

    saveSystemPermissionsOfUser(userId, permittedCodes){
        let permissions = [];
        if(permittedCodes && permittedCodes.length) {
            permittedCodes.forEach((item) => {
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
        const userId = e.key;
        this.setState({
            userId: userId,
            current: '' + userId,
            inputDisable:true
        });

        const user = this.props.users.getById(userId);
        if (user && !user.get('systemPermissions')) {
            this.props.getUserSystemPermissionsRequest(userId);
        }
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
            this.setState({
                userId:0,
                current:'',
            });
        }).catch(err => {
            message.error('删除失败');
            this.setState({
                delVisible:false
            });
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
}


UserManagementPage.contextTypes = {
    history: PropTypes.object.isRequired
};


export default reduxUtility.connectComponent({
    component: UserManagementPage,
    stateProps: [
        'lang',
        'users',
        'departmentsList'
    ],
    actionProps: [
        'clearError',
        'userListDataRequest',
        'departmentsListRequest',
        'getUserSystemPermissionsRequest',
    ]
});