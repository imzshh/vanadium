/**
 * Created by Administrator on 2016-7-15.
 */
import React, {Component} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';

import LoadingControl from 'LoadingControl';
import { Modal, Table } from 'antd';

import * as userApi from '../apis/usersApi';

class SelectUsersModal extends Component {

    constructor(props){
        super(props);
        this.state = {
            users: null,
            keys: [],
            userList: [],
            isLoading: false
        };
    }

    render(){
        const { visible, lang } = this.props;
        const { users, keys, isLoading } = this.state;

        const columns = [{
            title: lang.userName,
            dataIndex: 'name'
        }];

        let dataSource = [];
        users && users.forEach(user => {
            dataSource.push({
                key: user.id,
                name: user.name
            });
        });

        const pagination = {
            pageSize: 50,
            total:dataSource.length
        };

        const rowSelection = {
            selectedRowKeys: keys,
            onChange:(selectedRowKeys, selectedRows) => {
                this.setState({
                    userList: selectedRows,
                    keys:selectedRowKeys
                });
            }
        };
        let tableParams = {
            columns: columns,
            dataSource: []
        };
        if(dataSource && dataSource.length){
            tableParams = {
                columns: columns,
                dataSource: dataSource,
                pagination: pagination,
                scroll: { y: 350 },
                bodyStyle: {height: 350}
            };
        }
        return (
            <Modal maskClosable={false} onOk={this.handleSelectUsersOk.bind(this)} onCancel={this.handleCancelModal.bind(this)} visible={visible} title={lang.selectUsers}>
                {
                    isLoading ? <LoadingControl isLoading={isLoading}/> :
                                <Table rowSelection={rowSelection} size='middle' {...tableParams} style={{height: 440}}/>
                }
            </Modal>
        )
    }

    componentDidMount(){
        this.isMountedFlag = true;
        this.getUsers();
    }

    componentWillReceiveProps(nextProps){
        const {visible} = nextProps;
        if(visible != this.props.visible && visible){
            this.setState({
                keys: []
            });
        }
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    getUsers(){
        this.setState({
            isLoading: false
        },() => {
            userApi.listUsers().then(({req,body}) => {
                if(this.isMountedFlag){
                    this.setState({
                        users: body.users,
                        isLoading: false
                    });
                }
            }).catch(err => {
                if(this.isMountedFlag){
                    this.setState({
                        isLoading: false
                    });
                    this.props.setError(err);
                }
            });
        });
    }

    handleSelectUsersOk(){
        const { onChange } = this.props;
        const { userList, keys } = this.state;
        onChange && onChange(userList,keys);
    }

    handleCancelModal(){
        const {onCancel} = this.props;
        onCancel && onCancel();
    }
}

export default reduxUtility.connectComponent({
    component: SelectUsersModal,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});