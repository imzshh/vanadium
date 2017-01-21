/**
 * Created by benyue.liu on 2016/4/22.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as objectUtility from '../utilities/objectUtility'
import {Button, Card, Row,Col,Form,Input,Menu, Table,Tree,Select,Collapse,message,Modal} from 'antd';
import {delUser,addOneUser,editUser,editUserPwd} from '../apis/usersApi';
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

        let items = [
            {
                id: 'account',
                label: lang.loginName,
                required: true,
                rules: [
                    { required: true, message: lang.loginNameNotNull }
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
                label: lang.fullName,
                required: true,
                rules: [
                    { required: true, message: lang.userNameNotNull }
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
                fieldOptionsMapper: (fieldOptions, data) => {
                    fieldOptions.value = fieldOptions.value ? fieldOptions.value + '' : '';
                    fieldOptions.initialValue = fieldOptions.initialValue ? fieldOptions.initialValue + '' : '';
                    return fieldOptions;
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

        const layout = {
            labelSpan: 6,
            wrapperSpan: 15,
        };

        let actions = [
            <Button type="primary" htmlType="submit" key="save">{lang.save}</Button>
        ];

        return (
            <VForm items={items} actions={actions} data={data} layout={layout} onSubmitData={this.props.onSubmitData}>
            </VForm>
        )
    }

    getDepartmentsSelectOptions() {
        const {departments,lang} = this.props;
        let options = [];
        options.push(<Option key="" value="">{lang.noDepartment}</Option>);
        departments && departments.forEach((item) => {
            let optHtml = <Option key={item.id} value={item.id + ''}>{item.name}</Option>;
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
        const {lang, users, departments} = this.props;
        let inputDisable = this.state.inputDisable;

        let userData = {};
        if (this.state.userId) {
            userData = users.getById(this.state.userId);
        }

        const loopMenu = data => data.map((item) => {
            return <MenuItem key={item.get('id')}>{item.get('name')}</MenuItem>;
        });

        return (
            <div className="v-setting-page">
                <div className="v-setting-tools">
                    <Button type="primary" onClick={this.handlerAddClick.bind(this)}>{lang.add}</Button>
                    <Button onClick={this.handlerResetPwdClick.bind(this)}>{lang.changePassword}</Button>
                    <Button onClick={this.handlerDelClick.bind(this)}>{lang.delete}</Button>
                    <Modal title={lang.setPassword} visible={this.state.setPwdVisible}
                           onOk={this.handlerResetPwdSureClick.bind(this)} onCancel={this.handlerResetPwdCancel.bind(this)}>
                        <div className="v-modal-body-padding">
                            <Row type="flex" justify="center">
                                <Col span='4'>{lang.newPassword}</Col>
                                <Col span='12'><Input type="password" value={this.state.newPassword} onChange={this.handlerChangeNewPwd.bind(this)}/></Col>
                            </Row>
                            <Row type="flex" justify="center" style={{marginTop:'0.5em'}}>
                                <Col span='4'>{lang.confirmPassword}</Col>
                                <Col span='12'><Input type="password" value={this.state.rePassword} onChange={this.handlerChangeRePwd.bind(this)}/></Col>
                            </Row>
                        </div>
                    </Modal>
                    <Modal title={lang.confirm} visible={this.state.delVisible}
                           onOk={this.handlerDelSureClick.bind(this)} onCancel={this.handleDelCancel.bind(this)}>
                        <p>{lang.confirmDelUser}</p>
                    </Modal>
                </div>
                <div className="v-setting-left-nav">
                    {
                        users && users.count() ?
                            <Menu selectedKeys={[this.state.current]} onClick={this.handlerSelect.bind(this)}>
                                {loopMenu(users)}
                            </Menu> : <div className="v-no-data-prompt">{lang.noData}</div>
                    }
                </div>
                <div className="v-setting-right-form">
                    <div className="v-form-container-sm">
                        <UserForm lang={lang} data={userData} departments={departments} onSubmitData={this.handleUserFormSubmitData.bind(this)} />
                    </div>
                </div>
            </div>
        )
    }

    componentWillMount() {
        const {users,userListDataRequest,departmentsListRequest} = this.props;
        if(!users.count()){
            userListDataRequest();
        }
        departmentsListRequest();
    }

    componentWillUpdate(nextProps, nextState) {
        const user = nextProps.users.getById(nextState.userId);
        if (user && !user.get('systemPermissions')) {
            this.props.getUserSystemPermissionsRequest(nextState.userId);
        }
    }

    handleUserFormSubmitData(formData, originData) {
        const {lang} = this.props;
        let userId = this.state.userId;
        let flag = this.state.inputDisable;
        let user = {
            account: formData.account,
            password: formData.password,
            name: formData.name,
            email: formData.email,
            mobile: formData.mobile,
            departmentId : formData.departmentId ? parseInt(formData.departmentId,10) : formData.departmentId,
        };

        if(flag){
            editUser(userId, {user}).then(({response, body}) => {
                message.success(lang.editSuccessfully);
            }).then(() => {
                this.saveSystemPermissionsOfUser(userId, formData.permittedFunctionCodes);
            }).then(() => {
                this.props.userListDataRequest();
            }).catch(err => {
                this.props.setError(err);
            });
        }else{
            addOneUser({user}).then(({response, body}) => {
                userId = body.user.id;
                message.success(lang.addSuccessfully);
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
                this.props.setError(err);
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
            this.props.setError(err);
        });
    }

    handlerSelect(e){
        const userId = e.key;
        this.setState({
            userId: userId,
            current: '' + userId,
            inputDisable:true
        });
    }

    handlerDelClick(){
        let userId = this.state.userId;
        if(userId){
            this.setState({
                delVisible:true
            });
        }else{
            const {lang} = this.props;
            message.error(lang.pleaseSelectWillDeleteUser);
        }
    }

    handleDelCancel(){
        this.setState({
            delVisible:false
        });
    }

    handlerDelSureClick(){
        let userId = this.state.userId;
        const {lang} = this.props;
        delUser(userId).then(({response, body}) => {
            this.setState({
                userId:'',
                delVisible:false
            });
            message.success(lang.deletedSuccessfully);
        }).then(() => {
            this.props.userListDataRequest();
        }).then(() => {
            this.setState({
                userId:0,
                current:'',
            });
        }).catch(err => {
            this.props.setError(err);
            this.setState({
                delVisible:false
            });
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
        const {lang} = this.props;
        const {userId,newPassword,rePassword} = this.state;
        if(newPassword !== rePassword){
            Modal.error({
                title: lang.promptMessage,
                content: lang.twoPasswordsDiffer
            });
            return null;
        }
        editUserPwd({userId, newPassword}).then(({response, body}) => {
            this.setState({
                setPwdVisible:false
            });
            message.success(lang.resetPasswordSuccessfully);
        }).catch(err => {
            this.props.setError(err);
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

export default reduxUtility.connectComponent({
    component: UserManagementPage,
    stateProps: [
        'lang',
        'users',
        'departments'
    ],
    actionProps: [
        'setError',
        'userListDataRequest',
        'departmentsListRequest',
        'getUserSystemPermissionsRequest',
    ]
});