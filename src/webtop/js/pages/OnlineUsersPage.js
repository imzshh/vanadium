/**
 * Created by benyue.liu on 2016/10/8.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Table,Spin,Button} from 'antd';

class OnlineUsersPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            selectedKey: null
        };
    }

    render(){
        const {lang} = this.props;
        const columns = [{
            title: lang.userName,
            dataIndex: 'login',
            width: 100,
        },{
            title: lang.last + lang.accessTime,
            dataIndex: 'lastAccessAt',
            width: 120,
        },{
            title: lang.loginModel,
            dataIndex: 'applicationName',
            width: 100
        }];
        const dataSource = [];
        return (
            <div>
                <div className="v-toolbar" style={{marginLeft: '8px'}}>
                    <Button onClick={this.handleLogoutSelectedUserClick.bind(this)}>{lang.logout}</Button>
                </div>
                <div className="v-margin-left-top">
                    <Table columns={columns} on size='middle' dataSource={dataSource} scroll={{x:200,y:200}} pagination={false}>

                    </Table>
                </div>
            </div>
        )
    }

    componentDidMount(){

    }

    handleLogoutSelectedUserClick(){
        const {selectedKey} = this.state;
        if(selectedKey){

        }
    }
}

export default reduxUtility.connectComponent({
    component: OnlineUsersPage,
    stateProps: [
        'lang',
    ],
    actionProps: [
        'setError'
    ]
});