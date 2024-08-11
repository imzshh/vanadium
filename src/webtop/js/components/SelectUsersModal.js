/**
 * Created by Administrator on 2016-7-15.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';

import ModalControl from './ModalControl';
import LoadingControl from 'LoadingControl';
import { Modal, Table, Input, Icon } from 'antd';
const Search = Input.Search;

import * as userApi from '../apis/usersApi';

class SelectUsersModal extends Component {
    constructor(props) {
        super(props);
        this.state = {
            users: null,
            keys: [],
            userList: [],
            isLoading: false,
            searchValue: '',
        };
    }

    render() {
        const { visible, lang } = this.props;
        const { users, keys, isLoading, searchValue } = this.state;

        const columns = [
            {
                title: lang.fullName,
                dataIndex: 'name',
                width: '50%',
            },
            {
                title: lang.userName,
                dataIndex: 'account',
                width: '50%',
            },
        ];

        let dataSource = [];
        const lowerSearchValue = searchValue && searchValue.toLowerCase();
        users &&
            users.forEach((user) => {
                const userName = user.name;
                const userAccount = user.account;
                const lowerUserName = userName && userName.toLowerCase();
                const lowerUserAccount = userAccount && userAccount.toLowerCase();
                if (searchValue && lowerUserName.indexOf(lowerSearchValue) == -1 && lowerUserAccount.indexOf(lowerSearchValue) == -1) {
                    return;
                }
                dataSource.push({
                    key: user.id,
                    name: userName,
                    account: userAccount,
                });
            });

        const pagination = {
            pageSize: 50,
            total: dataSource.length,
        };

        const rowSelection = {
            selectedRowKeys: keys,
            onChange: (selectedRowKeys, selectedRows) => {
                this.setState({
                    userList: selectedRows,
                    keys: selectedRowKeys,
                });
            },
        };
        let tableParams = {
            columns: columns,
            dataSource: [],
        };
        if (dataSource && dataSource.length) {
            tableParams = {
                columns: columns,
                dataSource: dataSource,
                pagination: pagination,
                scroll: { y: 350 },
                bodyStyle: { height: 350 },
            };
        }
        return (
            <ModalControl
                maskClosable={false}
                onOk={this.handleSelectUsersOk.bind(this)}
                onCancel={this.handleCancelModal.bind(this)}
                visible={visible}
                title={lang.selectUsers}
            >
                <div className="" style={{ padding: '5px 10px' }}>
                    <Input
                        placeholder={lang.search}
                        style={{ width: 200 }}
                        addonAfter={<Icon type="search" />}
                        onChange={this.handleSearchValueChange.bind(this)}
                    />
                </div>
                <div>
                    {isLoading ? (
                        <LoadingControl isLoading={isLoading} />
                    ) : (
                        <Table
                            rowSelection={rowSelection}
                            size="middle"
                            {...tableParams}
                            style={{ height: 440 }}
                            onRowClick={this.handleSelectRow.bind(this)}
                        />
                    )}
                </div>
            </ModalControl>
        );
    }

    componentDidMount() {
        this.isMountedFlag = true;
        this.getUsers();
    }

    componentWillReceiveProps(nextProps) {
        const { visible } = nextProps;
        if (visible != this.props.visible && visible) {
            this.setState({
                keys: [],
                userList: [],
            });
        }
    }

    componentWillUnmount() {
        this.isMountedFlag = false;
    }

    handleSelectRow(row) {
        const { keys } = this.state;
        const selectedKeys = [].concat(keys);
        const rowIndex = selectedKeys.indexOf(row.key);
        if (rowIndex == -1) {
            selectedKeys.push(row.key);
        } else {
            selectedKeys.splice(rowIndex, 1);
        }
        this.setState({
            keys: selectedKeys,
        });
    }

    handleSearchValueChange(e) {
        this.setState({
            searchValue: e.target.value,
        });
    }

    getUsers() {
        this.setState(
            {
                isLoading: false,
            },
            () => {
                userApi
                    .listUsers()
                    .then(({ req, body }) => {
                        if (this.isMountedFlag) {
                            this.setState({
                                users: body.users,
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

    handleSelectUsersOk() {
        const { onChange } = this.props;
        const { userList, keys } = this.state;
        onChange && onChange(userList, keys);
    }

    handleCancelModal() {
        const { onCancel } = this.props;
        onCancel && onCancel();
    }
}

export default reduxUtility.connectComponent({
    component: SelectUsersModal,
    stateProps: ['lang'],
    actionProps: ['setError'],
});
