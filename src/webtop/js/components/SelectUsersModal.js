/**
 * Created by Administrator on 2016-7-15.
 */
import React, {Component} from 'react';
import {message,Modal,Table} from 'antd';
import * as reduxUtility from '../utilities/reduxUtility';
import * as userApi from '../apis/usersApi';


class SelectUsersModal extends Component {

    constructor(props){
        super(props);
        this.state = {
            users: null,
            keys: [],
            userList: []
        };
    }

    render(){
        const {visible,lang} = this.props;
        const {users,keys} = this.state;
        const columns = [{
            title: lang.userName,
            dataIndex: 'name'
        }];
        let dataSource = [];
        if(users){
            users.forEach(user => {
                let obj = {
                    key: user.id,
                    name: user.name
                };
                dataSource.push(obj);
            });
        }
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
                <Table rowSelection={rowSelection} size='middle' {...tableParams} style={{height: 440}}>
                </Table>
            </Modal>
        )
    }

    componentDidMount(){
        this.isMountedFlag = true;
        userApi.listUsers().then(({req,body}) => {
            if(this.isMountedFlag){
                this.setState({
                    users: body.users
                });
            }
        }).catch(err => {
            this.props.setError(err);
        });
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

    handleSelectUsersOk(){
        if(this.props.onChange){
            const {userList} = this.state;
            this.props.onChange(userList);
        }
        if(this.props.onShowModal){
            this.props.onShowModal(false);
        }
    }

    handleCancelModal(){
        if(this.props.onShowModal){
            this.props.onShowModal(false);
        }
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