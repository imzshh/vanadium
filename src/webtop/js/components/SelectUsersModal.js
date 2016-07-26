/**
 * Created by Administrator on 2016-7-15.
 */
import React, {Component} from 'react';
import {message,Modal,Table} from 'antd';
import * as reduxUtility from '../utilities/reduxUtility';
import * as userApi from '../apis/userManagementApi';


class SelectUsersModal extends Component {

    constructor(props){
        super(props);
        this.state = {
            users: null,
            keys: [],
            userList: []
        }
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
        return (
            <Modal onOk={this.handleSelectUsersOk.bind(this)} onCancel={this.handleCancelModal.bind(this)} visible={visible}>
                <Table rowSelection={rowSelection} onRowClick={this.handleRowClick.bind(this)} pagination={pagination} scroll={{ y: 200 }}
                       bodyStyle={{height: 400}} columns={columns} dataSource={dataSource}>
                </Table>
            </Modal>
        )
    }

    componentWillMount(){
        userApi.listUsers().then(({req,body}) => {
            this.setState({
                users: body.users
            });
        }).catch(err => {
            this.props.setError(err);
        });
    }

    handleRowClick(data){
        const {keys} = this.state;
        let list = [].concat(keys);
        if(list.indexOf(data.key) == -1){
            list.push(data.key);
        }else{
            list.splice(list.indexOf(data.key),1);
        }
        this.setState({
            keys: list
        });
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