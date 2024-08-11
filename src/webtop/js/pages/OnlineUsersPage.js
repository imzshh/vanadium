/**
 * Created by benyue.liu on 2016/10/8.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtopUtility from '../utilities/webtopUtility';
import DateTime from '../utilities/DateTime';

import LoadingControl from 'LoadingControl';
import { Table, Button, Modal } from 'antd';
const confirm = Modal.confirm;

import * as onlineUsersApi from '../apis/onlineUsersApi';

class OnlineUsersPage extends Component {
    constructor(props) {
        super(props);
        this.state = {
            selectedUser: null,
            onlineUsers: [],
            isLoading: false,
        };
    }

    render() {
        const { lang, appState } = this.props;
        const { onlineUsers, isLoading } = this.state;

        const columns = [
            {
                title: lang.userName,
                dataIndex: 'account',
                width: 100,
            },
            {
                title: lang.last + lang.accessTime,
                dataIndex: 'lastAccessedAt',
                width: 200,
            },
            {
                title: lang.loginModel,
                dataIndex: 'applicationName',
                width: 200,
            },
        ];

        const dataSource = [];
        if (onlineUsers && onlineUsers.length) {
            onlineUsers.forEach((user) => {
                const time = user.lastAccessedAt ? DateTime.parse(user.lastAccessedAt).toString() : '';
                const obj = {
                    key: user.tokenId,
                    lastAccessedAt: time,
                };
                const userObj = Object.assign({}, user, obj);
                dataSource.push(userObj);
            });
        }

        const tableStyle = {
            height: 'calc(100vh - 160px)',
            minHeight: 300,
        };
        let tableParams = {
            columns: columns,
            dataSource: [],
            scroll: { x: true },
        };
        if (dataSource && dataSource.length) {
            tableParams = {
                columns: columns,
                dataSource: dataSource,
                scroll: { x: true, y: tableStyle.height },
                bodyStyle: tableStyle,
            };
        }

        const hasRight = webtopUtility.hasRightToPerformSystemAction(appState, 'onlineUser', 'manage');
        if (!hasRight) {
            return <div>No permission.</div>;
        }

        return (
            <div style={{ marginTop: '8px' }}>
                <div className="v-toolbar" style={{ marginLeft: '8px' }}>
                    <Button onClick={this.handleLogoutSelectedUserClick.bind(this)}>{lang.logout}</Button>
                </div>
                <div className="v-margin-left-top" style={{ width: '500px' }}>
                    {isLoading ? (
                        <LoadingControl isLoading={isLoading} style={tableStyle} />
                    ) : (
                        <Table
                            {...tableParams}
                            size="middle"
                            pagination={false}
                            rowClassName={this.settingRowStyle.bind(this)}
                            onRowClick={this.handleSelectOnlineUserClick.bind(this)}
                        ></Table>
                    )}
                </div>
            </div>
        );
    }

    componentDidMount() {
        this.isMountedFlag = true;
        this.getOnlineUsersList();
    }

    componentWillUnmount() {
        this.isMountedFlag = false;
    }

    settingRowStyle(value) {
        const { selectedUser } = this.state;
        let className = '';
        if (selectedUser && selectedUser.key == value.key) {
            className = 'v-table-tr';
        }
        return className;
    }

    handleSelectOnlineUserClick(data, index) {
        this.setState({
            selectedUser: data,
        });
    }

    handleLogoutSelectedUserClick() {
        const { lang } = this.props;
        const { selectedUser } = this.state;
        if (selectedUser) {
            confirm({
                title: lang.sureLogoutOnlineUser(selectedUser.account),
                onOk: () => {
                    onlineUsersApi
                        .deleteOnlineUser(selectedUser.tokenId)
                        .then(({ request, body }) => {
                            if (this.isMountedFlag) {
                                this.setState({
                                    selectedUser: null,
                                });
                            }
                        })
                        .then(() => {
                            this.getOnlineUsersList();
                        })
                        .catch((err) => {
                            this.props.setError(err);
                        });
                },
                onCancel: () => {},
            });
        }
    }

    getOnlineUsersList() {
        this.setState(
            {
                isLoading: true,
            },
            () => {
                onlineUsersApi
                    .listOnlineUsers()
                    .then(({ request, body }) => {
                        if (this.isMountedFlag) {
                            this.setState({
                                onlineUsers: body.onlineUsers,
                                isLoading: false,
                            });
                        }
                    })
                    .catch((err) => {
                        if (this.isMountedFlag) {
                            this.setState({
                                isLoading: false,
                            });
                            this.props.setError(err);
                        }
                    });
            },
        );
    }
}

export default reduxUtility.connectComponent({
    component: OnlineUsersPage,
    stateProps: ['lang', 'appState'],
    actionProps: ['setError'],
});
