import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { Link } from 'react-router';
import DateTime from '../utilities/DateTime';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtopUtility from '../utilities/webtopUtility';

import FontAwesome from 'FontAwesome';
import LoadingControl from 'LoadingControl';
import MenuTreeEditBox from '../components/MenuTreeEditBox';
import SelectUsersModal from '../components/SelectUsersModal';
import RolesPermissionManagementSection from '../components/RolesPermissionManagementSection';
import { Menu, Tooltip, message, Form, Input, Modal, Table, Button, Tabs } from 'antd';
const confirm = Modal.confirm;
const { TabPane } = Tabs;

import * as rolesApi from '../apis/rolesApi';

class RolesManagementPage extends Component {
    constructor(props) {
        super(props);
        this.state = {
            isRolesLoading: false,
            isUsersInRoleLoading: false,
            userModalVisible: false,
            roles: null,
            usersInRole: null,
        };
    }

    render() {
        const { lang, appState } = this.props;
        const { roleId } = this.props.params;
        const { isRolesLoading, userModalVisible, isUsersInRoleLoading, roles, usersInRole } = this.state;

        const userColumns = [
            {
                title: lang.fullName,
                dataIndex: 'name',
            },
            {
                title: lang.userName,
                dataIndex: 'account',
            },
            {
                title: lang.operation,
                render: (text, data, index) => {
                    return (
                        <span className="v-operation-btn" onClick={() => this.handleDeleteUserInRole(data.key, data.name)}>
                            {lang.remove}
                        </span>
                    );
                },
                width: 100,
            },
        ];

        const userDataSource = [];
        usersInRole &&
            usersInRole.forEach((user) => {
                userDataSource.push({
                    key: user.id,
                    name: user.name,
                    account: user.account,
                });
            });

        const hasRight = webtopUtility.hasRightToPerformSystemAction(appState, 'role', 'manage');
        if (!hasRight) {
            return <div>No permission.</div>;
        }

        return (
            <div className="v-normal-page-container">
                <div className="v-project-reportCatalog-nav">
                    <Menu selectedKeys={[roleId]} onClick={this.handleSelectRole.bind(this)}>
                        {roles &&
                            roles.map((role) => {
                                return <Menu.Item key={role.id}>{role.name}</Menu.Item>;
                            })}
                    </Menu>
                </div>
                <div className="v-project-reportCatalog-content v-reportCatalog-container">
                    <Tabs>
                        <TabPane tab={lang.users} key="users">
                            <Button type="primary" disabled={!roleId} onClick={this.handleShowUsersModal.bind(this)}>
                                {lang.add}
                            </Button>
                            <SelectUsersModal
                                visible={userModalVisible}
                                onChange={this.handleSureSelectedUsers.bind(this)}
                                onCancel={this.handleCancelUsersModal.bind(this)}
                            />
                            <div className="v-report-template-menu" style={{ paddingTop: 20 }}>
                                <Table size="middle" columns={userColumns} dataSource={userDataSource} />
                            </div>
                        </TabPane>
                        <TabPane tab={lang.permission} key="permission">
                            <RolesPermissionManagementSection roleId={roleId} />
                        </TabPane>
                    </Tabs>
                </div>
            </div>
        );
    }

    componentDidMount() {
        this.isMountedPage = true;
        const { roleId } = this.props.params;
        this.getRolesData();
        roleId && this.getUsersInRoleData();
    }

    componentDidUpdate(nextProps, nextState) {
        if (this.props.params.roleId != nextProps.params.roleId) {
            this.getUsersInRoleData();
        }
    }

    componentWillUnmount() {
        this.isMountedPage = false;
    }

    handleShowUsersModal() {
        const { roleId } = this.props.params;
        if (!roleId) {
            const { lang } = this.props;
            message.error(lang.noSelectRole);
            return;
        }
        this.setState({
            userModalVisible: true,
        });
    }

    handleSureSelectedUsers(users, userIds) {
        const { lang } = this.props;
        const { roleId } = this.props.params;
        if (!userIds || !userIds.length) {
            message.error(lang.noSelectUser);
            return;
        }
        if (!roleId) {
            message.error(lang.noSelectRole);
            return;
        }
        const options = {
            roleId: roleId,
            userIds: userIds,
        };
        this.addUsersInRoleRequest(options);
    }

    handleCancelUsersModal() {
        this.setState({
            userModalVisible: false,
        });
    }

    handleSelectRole(item) {
        const url = `/admin/roles/${item.key}`;
        item.key && this.context.router.push(url);
    }

    handleDeleteUserInRole(userId, userName) {
        const { lang } = this.props;
        confirm({
            title: lang.confirmRemoveItem.replace('${name}', userName),
            onOk: () => {
                const { roleId } = this.props.params;
                const options = {
                    userId: userId,
                    roleId: roleId,
                };
                this.deleteUserInRoleRequest(options);
            },
            onCancel: () => {},
        });
    }

    getRolesData() {
        const { isRolesLoading } = this.state;
        if (isRolesLoading) {
            return;
        }
        this.setState(
            {
                isRolesLoading: true,
            },
            () => {
                this.getRolesRequest();
            },
        );
    }

    getUsersInRoleData() {
        const { roleId } = this.props.params;
        const { isUsersInRoleLoading } = this.state;
        if (!roleId || isUsersInRoleLoading) {
            return;
        }
        this.setState(
            {
                isUsersInRoleLoading: true,
            },
            () => {
                this.getUsersInRoleRequest(roleId);
            },
        );
    }

    addUsersInRoleRequest(options) {
        rolesApi
            .addUsersInRole(options)
            .then(({ response, body }) => {
                if (this.isMountedPage) {
                    this.setState({
                        userModalVisible: false,
                    });
                    const { lang } = this.props;
                    message.success(lang.addSuccessfully);
                }
            })
            .then(() => {
                this.getUsersInRoleData();
            })
            .catch((err) => {
                if (this.isMountedPage) {
                    this.setState({
                        userModalVisible: false,
                        isUsersInRoleLoading: false,
                    });
                    this.props.setError(err);
                }
            });
    }

    deleteUserInRoleRequest(options) {
        rolesApi
            .deleteUserInRole(options)
            .then(({ response, body }) => {
                if (this.isMountedPage) {
                    const { lang } = this.props;
                    message.success(lang.deletedSuccessfully);
                }
            })
            .then(() => {
                this.getUsersInRoleData();
            })
            .catch((err) => {
                if (this.isMountedPage) {
                    this.setState({
                        isUsersInRoleLoading: false,
                    });
                    this.props.setError(err);
                }
            });
    }

    getRolesRequest() {
        rolesApi
            .listRoles()
            .then(({ response, body }) => {
                if (this.isMountedPage) {
                    this.setState({
                        isRolesLoading: false,
                        roles: body.roles,
                    });
                }
            })
            .catch((err) => {
                if (this.isMountedPage) {
                    this.setState({
                        isRolesLoading: false,
                    });
                    this.props.setError(err);
                }
            });
    }

    getUsersInRoleRequest(roleId) {
        rolesApi
            .listUsersInRole(roleId)
            .then(({ response, body }) => {
                if (this.isMountedPage) {
                    this.setState({
                        isUsersInRoleLoading: false,
                        usersInRole: body.users,
                    });
                }
            })
            .catch((err) => {
                if (this.isMountedPage) {
                    this.setState({
                        isUsersInRoleLoading: false,
                    });
                    this.props.setError(err);
                }
            });
    }
}

RolesManagementPage.contextTypes = {
    router: PropTypes.object.isRequired,
};

export default reduxUtility.connectComponent({
    component: RolesManagementPage,
    stateProps: ['lang', 'parts', 'projects', 'plants', 'appState'],
    actionProps: ['setError'],
});
