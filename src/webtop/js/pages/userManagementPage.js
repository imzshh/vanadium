/**
 * Created by benyue.liu on 2016/4/22.
 */
import React, { Component } from 'react';
import PropTypes from 'prop-types';
import * as reduxUtility from '../utilities/reduxUtility';
import * as objectUtility from '../utilities/objectUtility';
import * as webtopUtility from '../utilities/webtopUtility';

import ModalControl from '../components/ModalControl';
import VForm from '../components/VForm';
import SystemFunctionTree from '../components/SystemFunctionTree';
import LoadingControl from 'LoadingControl';
import { Button, Row, Col, Input, Menu, Select, message, Modal } from 'antd';
const MenuItem = Menu.Item;
const Option = Select.Option;
const confirm = Modal.confirm;

import * as usersApi from '../apis/usersApi';
import * as rolesApi from '../apis/rolesApi';
import * as permissionApi from '../apis/permissionApi';

class UserName extends Component {
    constructor(props) {
        super(props);
    }

    render() {
        const { value, disabled = false, lang } = this.props;

        const btnStyle = {
            position: 'absolute',
            top: 2,
            left: '102%',
        };
        return (
            <div className="v-position-relative">
                <Input value={value} disabled={disabled} onChange={this.handleUserNameChange.bind(this)} />
                <Button type="primary" style={btnStyle} onClick={this.handleRandomUserName.bind(this)}>
                    {lang.randomLoginName}
                </Button>
            </div>
        );
    }

    handleUserNameChange(e) {
        const { onChange } = this.props;
        onChange && onChange(e.target.value);
    }

    handleRandomUserName() {
        const { onChange } = this.props;
        const charArray = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k', 'l', 'm', 'n', 'o', 'p', 'q', 'r', 's', 't', 'u', 'v', 'w', 'x', 'y', 'z'];
        let userName = '';
        for (let i = 0; i < 5; i++) {
            const charIndex = Math.round(Math.random() * 25);
            userName += charArray[charIndex];
        }
        onChange && onChange(userName);
    }
}

class UserForm extends Component {
    render() {
        const { lang, data, loading } = this.props;

        let items = [
            {
                id: 'account',
                label: lang.loginName,
                required: true,
                rules: [{ required: true, message: lang.loginNameNotNull }],
                controlType: UserName,
                valuePropName: 'value',
                trigger: 'onChange',
                controlPropsMapper: (controlProps, data) => {
                    controlProps.disabled = !!objectUtility.getValue(data, 'id');
                    controlProps.lang = lang;
                    return controlProps;
                },
            },
            {
                id: 'password',
                label: lang.loginPassword,
                required: true,
                rules: [{ required: true, message: lang.passwordNullError }],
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
                rules: [{ required: true, message: lang.userNameNotNull }],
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
                },
            },
            {
                id: 'roleIds',
                label: lang.role,
                controlType: Select,
                controlPropsMapper: (controlProps, data) => {
                    controlProps.mode = 'multiple';
                    return controlProps;
                },
                controlChildren: this.getRolesSelectOptions(),
                controlValueMapper: function (data) {
                    let roleIds = objectUtility.getValue(data, 'roleIds');
                    return (roleIds || []).map((item) => item.toString());
                },
                fieldOptionsMapper: (fieldOptions, data) => {
                    fieldOptions.value = fieldOptions.value || [];
                    fieldOptions.initialValue = fieldOptions.initialValue || [];
                    return fieldOptions;
                },
            },
        ];

        const layout = {
            labelSpan: 6,
            wrapperSpan: 15,
        };

        let actions = [
            <Button type="primary" htmlType="submit" key="save" loading={loading} disabled={loading}>
                {' '}
                {lang.save}{' '}
            </Button>,
        ];

        return <VForm items={items} actions={actions} data={data} layout={layout} onSubmitData={this.props.onSubmitData} />;
    }

    getDepartmentsSelectOptions() {
        const { departments, lang } = this.props;
        let options = [];
        options.push(
            <Option key="" value="">
                {' '}
                {lang.noDepartment}{' '}
            </Option>,
        );
        departments &&
            departments.forEach((item) => {
                let optHtml = (
                    <Option key={item.id} value={item.id + ''}>
                        {' '}
                        {item.name}{' '}
                    </Option>
                );
                options.push(optHtml);
            });
        return options;
    }

    getRolesSelectOptions() {
        const { roles, lang } = this.props;
        let options = [];
        roles &&
            roles.forEach((item) => {
                let optHtml = (
                    <Option key={item.id} value={item.id + ''}>
                        {' '}
                        {item.name}{' '}
                    </Option>
                );
                options.push(optHtml);
            });
        return options;
    }
}

class UserManagementPage extends Component {
    constructor(props) {
        super(props);
        this.state = {
            rePassword: '',
            newPassword: '',
            setPwdVisible: false,
            isUsersLoading: false,
            isDeleting: false,
            isSubmitting: false,
        };
    }

    render() {
        const { lang, users, departments, appState } = this.props;
        const { userId } = this.props.params;
        const { setPwdVisible, newPassword, rePassword, isUsersLoading, isDeleting, isSubmitting, roles } = this.state;

        let userData = {};
        if (userId && users) {
            userData = users.getById(userId);
        }

        const hasRight = webtopUtility.hasRightToPerformSystemAction(appState, 'user', 'manage');
        if (!hasRight) {
            return <div>No permission.</div>;
        }

        return (
            <div className="v-setting-page">
                <div className="v-setting-tools">
                    <Button type="primary" onClick={this.handlerAddClick.bind(this)}>
                        {' '}
                        {lang.add}{' '}
                    </Button>
                    <Button onClick={this.handlerResetPwdClick.bind(this)}> {lang.changePassword} </Button>
                    <Button loading={isDeleting} disabled={isDeleting} onClick={this.handleDeleteUser.bind(this)}>
                        {' '}
                        {lang.delete}{' '}
                    </Button>
                    <ModalControl
                        maskClosable={false}
                        title={lang.setPassword}
                        visible={setPwdVisible}
                        onOk={this.handlerResetPwdSureClick.bind(this)}
                        onCancel={this.handlerResetPwdCancel.bind(this)}
                    >
                        <div className="v-modal-body-padding">
                            <Row type="flex" justify="center">
                                <Col span="4"> {lang.newPassword}</Col>
                                <Col span="12">
                                    <Input type="password" value={newPassword} onChange={this.handlerChangeNewPwd.bind(this)} />
                                </Col>
                            </Row>
                            <Row type="flex" justify="center" style={{ marginTop: '0.5em' }}>
                                <Col span="4"> {lang.confirmPassword}</Col>
                                <Col span="12">
                                    <Input type="password" value={rePassword} onChange={this.handlerChangeRePwd.bind(this)} />
                                </Col>
                            </Row>
                        </div>
                    </ModalControl>
                </div>
                {isUsersLoading ? (
                    <div className="v-setting-left-nav">
                        <LoadingControl isLoading={isUsersLoading} />
                    </div>
                ) : (
                    <div className="v-setting-left-nav">
                        {users && users.count() ? (
                            <Menu selectedKeys={[userId]} onClick={this.handleSelectUser.bind(this)}>
                                {users.map((item) => {
                                    return <MenuItem key={item.get('id')}>{item.get('name')}</MenuItem>;
                                })}
                            </Menu>
                        ) : (
                            <div className="v-no-data-prompt">{lang.noData}</div>
                        )}
                    </div>
                )}

                <div className="v-setting-right-form">
                    <div className="v-form-container-sm">
                        <UserForm
                            lang={lang}
                            data={userData}
                            loading={isSubmitting}
                            departments={departments}
                            roles={roles}
                            onSubmitData={this.handleUserFormSubmitData.bind(this)}
                        />
                    </div>
                </div>
            </div>
        );
    }

    componentDidMount() {
        this.isMountedFlag = true;
        const { users, userListDataRequest, departmentsListRequest } = this.props;
        if (!users.count()) {
            userListDataRequest();
        }
        departmentsListRequest();
        this.listRolesRequest();
    }

    componentDidUpdate(nextProps) {}

    getUserSystemPermissions() {
        const { users, getUserSystemPermissionsRequest } = this.props;
        const { userId } = this.props.params;
        const user = users && userId && users.getById(userId);
        if (user && !user.get('systemPermissions')) {
            getUserSystemPermissionsRequest(userId);
        }
    }

    componentWillUnmount() {
        this.isMountedFlag = false;
    }

    listRolesRequest() {
        rolesApi
            .listRoles()
            .then(({ response, body }) => {
                if (this.isMountedFlag) {
                    this.setState({
                        roles: body.roles,
                    });
                }
            })
            .catch((err) => {
                if (this.isMountedFlag) {
                    this.setState({
                        isRolesLoading: false,
                    });
                    this.props.setError(err);
                }
            });
    }

    handleUserFormSubmitData(formData, originData) {
        console.log(formData);
        const { userId } = this.props.params;
        const { isSubmitting } = this.state;
        let user = {
            account: formData.account,
            password: formData.password,
            name: formData.name,
            email: formData.email,
            mobile: formData.mobile,
            departmentId: formData.departmentId && parseInt(formData.departmentId, 10),
            roleIds: (formData.roleIds || []).map((item) => parseInt(item, 10)),
        };
        const options = {
            user: user,
        };
        if (userId) {
            options.userId = userId;
            !isSubmitting &&
                this.setState(
                    {
                        isSubmitting: true,
                    },
                    () => {
                        this.editUserRequest(options, formData.permittedFunctionCodes);
                    },
                );
        } else {
            this.createUserRequest(options, formData.permittedFunctionCodes);
        }
    }

    saveSystemPermissionsOfUser(userId, permittedCodes) {
        let permissions = [];
        if (permittedCodes && permittedCodes.length) {
            permittedCodes.forEach((item) => {
                let permissionsObj = {
                    assigneeId: userId,
                    assigneeType: 'user',
                    functionCode: item,
                    permission: 1,
                    resourceId: 0,
                    resourceType: 'system',
                };
                permissions.push(permissionsObj);
            });
        }
        let options = {
            userId: userId,
            permissions: permissions,
        };
        permissionApi
            .editAppointUserPermissionsSubmit(options)
            .then(({ response, body }) => {
                //message.success('操作成功');
            })
            .catch((err) => {
                this.props.setError(err);
            });
    }

    handleSelectUser(e) {
        this.context.router.push(`/admin/users/${e.key}`);
    }

    getUsers() {
        const { userListDataRequest } = this.props;
        this.setState(
            {
                isUsersLoading: true,
            },
            () => {
                userListDataRequest(() => {
                    this.setState({
                        isUsersLoading: false,
                    });
                });
            },
        );
    }

    handleDeleteUser() {
        const { lang } = this.props;
        const { userId } = this.props.params;
        if (!userId) {
            message.error(lang.pleaseSelectWillDeleteUser);
            return;
        }
        if (this.state.isDeleting) {
            return;
        }
        confirm({
            title: lang.confirmDelUser,
            onOk: () => {
                this.setState(
                    {
                        isDeleting: true,
                    },
                    () => {
                        this.deleteUserRequest(userId);
                    },
                );
            },
            onCancel() {},
        });
    }

    deleteUserRequest(userId) {
        const { lang, setError } = this.props;
        usersApi
            .delUser(userId)
            .then(({ response, body }) => {
                if (this.isMountedFlag) {
                    this.setState({
                        isDeleting: false,
                    });
                    this.context.router.push(`/admin/users`);
                    message.success(lang.deletedSuccessfully);
                }
            })
            .then(() => {
                this.getUsers();
            })
            .catch((err) => {
                if (this.isMountedFlag) {
                    this.setState({
                        isDeleting: false,
                    });
                    setError(err);
                }
            });
    }

    handlerAddClick() {
        this.context.router.push(`/admin/users`);
    }

    handlerChangeNewPwd(e) {
        this.setState({
            newPassword: e.target.value,
        });
    }

    handlerChangeRePwd(e) {
        this.setState({
            rePassword: e.target.value,
        });
    }

    handlerResetPwdSureClick() {
        const { lang } = this.props;
        const { userId } = this.props.params;
        const { newPassword, rePassword } = this.state;
        if (newPassword !== rePassword) {
            Modal.error({
                title: lang.promptMessage,
                content: lang.twoPasswordsDiffer,
            });
            return null;
        }
        usersApi
            .editUserPwd({ userId, newPassword })
            .then(({ response, body }) => {
                if (this.isMountedFlag) {
                    this.setState({
                        setPwdVisible: false,
                    });
                    message.success(lang.resetPasswordSuccessfully);
                }
            })
            .catch((err) => {
                if (this.isMountedFlag) {
                    this.setState({
                        setPwdVisible: false,
                    });
                    this.props.setError(err);
                }
            });
    }

    handlerResetPwdCancel() {
        this.setState({
            setPwdVisible: false,
        });
    }

    handlerResetPwdClick() {
        this.setState({
            setPwdVisible: true,
        });
    }

    createUserRequest(options, permittedFunctionCodes) {
        const { lang, setError } = this.props;
        let userId = null;
        usersApi
            .addOneUser(options)
            .then(({ response, body }) => {
                userId = body.user && body.user.id;
                this.context.router.push(`/admin/users/${userId}`);
                message.success(lang.addSuccessfully);
            })
            .then(() => {
                usersApi.setRolesOfUser({
                    userId: userId,
                    roleIds: options.user.roleIds,
                });
            })
            .then(() => {
                this.getUsers();
            })
            .catch((err) => {
                setError(err);
            });
    }

    editUserRequest(options, permittedFunctionCodes) {
        const { lang, setError } = this.props;
        const { userId } = this.props.params;
        usersApi
            .editUser(options)
            .then(({ response, body }) => {
                if (this.isMountedFlag) {
                    this.setState({
                        isSubmitting: false,
                    });
                    message.success(lang.editSuccessfully);
                }
            })
            .then(() => {
                usersApi.setRolesOfUser({
                    userId: userId,
                    roleIds: options.user.roleIds,
                });
            })
            .then(() => {
                this.getUsers();
            })
            .catch((err) => {
                if (this.isMountedFlag) {
                    this.setState({
                        isSubmitting: false,
                    });
                    setError(err);
                }
            });
    }
}

UserManagementPage.contextTypes = {
    router: PropTypes.object.isRequired,
};

export default reduxUtility.connectComponent({
    component: UserManagementPage,
    stateProps: ['lang', 'appState', 'users', 'departments', 'roles'],
    actionProps: ['setError', 'userListDataRequest', 'departmentsListRequest', 'getUserSystemPermissionsRequest'],
});
