/**
 * Created by Administrator on 2016-7-8.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Menu,Input,InputNumber,Table,Checkbox,Row,Col,message} from 'antd';

import AlarmConditionModal from '../components/AlarmConditionModal';

class AlarmSettingPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            visible: false,
            pointId: null,
            pointList: [],
            userId: null,
            usersDataSource: null,
            userList: []
        }
    }

    render(){
        const {lang} = this.props;
        const {visible,usersDataSource} = this.state;
        const usersColumns = [{
            title: '用户',
            dataIndex: 'memberName'
        },{
            title: '短信通知',
            render: (text,data,index) => {
                let checked = false;
                if(data.channels.indexOf('sms') != -1){
                    checked = true;
                }
                return <Checkbox value='sms' checked={checked} onChange={this.handleSMSCheckBoxChange.bind(this,data)}></Checkbox>
            }
        },{
            title: '邮箱通知',
            render: (text,data,index) => {
                let checked = false;
                if(data.channels.indexOf('email') != -1){
                    checked = true;
                }
                return <Checkbox value='email' checked={checked} onChange={this.handleEmailCheckBoxChange.bind(this,data)}></Checkbox>
            }
        }];

        const pointsColumns = [{
            title: '测点',
            dataIndex: 'points'
        },{
            title: '报警条件',
            dataIndex: 'alarmRule'
        },{
            title: '操作',
            render: (text,data,index) => {
                return <span onClick={this.settingPoint.bind(this,data)}>设置</span>
            }
        }];
        const pointsDataSource = [{
            key: 1,
            points: 'LD0119H[Y]',
            alarmRule: 'hi啊是阿叔赛'
        }];
        return (
            <div className='v-chart-container'>
                <div className='v-left-form'>

                </div>
                <div className='v-right-chart-content'>
                    <ul className='v-show-ul'>
                      <li>{lang.alarmName}</li>
                      <li>
                          <Input style={{width:300}}/>
                      </li><br/>
                      <li className='v-font-ver-top'>{lang.alarmUser}</li>
                      <li>
                          <Table pagination={false} style={{width:500}} columns={usersColumns} scroll={{x:true,y:200}} dataSource={usersDataSource}></Table>
                      </li><br/>
                      <li className='v-font-ver-top'>{lang.monitoringPoints}</li>
                      <li>
                          <Table pagination={false} style={{width:500}} columns={pointsColumns} scroll={{x:true,y:200}} dataSource={pointsDataSource}></Table>
                          <AlarmConditionModal visible={visible} onShowModal={this.handleShowAlarmSettingModal.bind(this)} onChange={this.getAlarmSettingFormValues.bind(this)}></AlarmConditionModal>
                      </li><br/>
                      <li>{lang.alarmRule}</li>
                      <li>
                          以上测点中触发<InputNumber style={{margin:'5px 5px'}}/>个即报警
                      </li>
                    </ul>
                </div>
            </div>
        )
    }

    componentWillMount(){
        const usersDataSource = [{
            key: 3,
            memberName: "Eric",
            channels: "sms,email"
        }];
        this.setState({
            usersDataSource: usersDataSource
        });
    }

    settingPoint(data){
        this.setState({
            visible: true
        });
    }

    handleSMSCheckBoxChange(data){
        const {usersDataSource} = this.state;
        let users = [].concat(usersDataSource);
        users.forEach(user => {
            if(user.key == data.key){
                let channels = user.channels;
                if(channels){
                    let list = channels.split(',');
                    if(list.indexOf('sms') != -1){
                        list.splice(list.indexOf('sms'),1);
                        user.channels = list.join();
                    }else{
                        list.push('sms');
                        user.channels = list.join();
                    }
                }else{
                    user.channels = 'sms';
                }
            }
        });
        this.setState({
            usersDataSource: users
        });
    }

    handleEmailCheckBoxChange(data){
        const {usersDataSource} = this.state;
        let users = [].concat(usersDataSource);
        users.forEach(user => {
            if(user.key == data.key){
                let channels = user.channels;
                if(channels){
                    let list = channels.split(',');
                    if(list.indexOf('email') != -1){
                        list.splice(list.indexOf('email'),1);
                        user.channels = list.join();
                    }else{
                        list.push('email');
                        user.channels = list.join();
                    }
                }else{
                    user.channels = 'email';
                }
            }
        });
        this.setState({
            usersDataSource: users
        });
    }

    handleShowAlarmSettingModal(visible){
        this.setState({
            visible: visible
        });
    }

    getAlarmSettingFormValues(values){

    }
}

export default reduxUtility.connectComponent({
    component: AlarmSettingPage,
    stateProps: [
        'lang'
    ],
    actionProps: []
});