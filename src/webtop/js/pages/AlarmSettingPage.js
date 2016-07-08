/**
 * Created by Administrator on 2016-7-8.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Menu,Input,InputNumber,Table,Checkbox,Row,Col,message} from 'antd';

import AlarmSettingModal from '../components/AlarmSettingModal';

class AlarmSettingPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            visible: false
        }
    }

    render(){
        const {lang} = this.props;
        const {visible} = this.state;
        const usersColumns = [{
            title: '用户',
            dataIndex: 'users'
        },{
            title: '短信通知',
            dataIndex: 'sms'
        },{
            title: '邮箱通知',
            dataIndex: 'email'
        }];
        const usersDataSource = [{
            key: 1,
            users: '333',
            sms: <Checkbox value='33334444'></Checkbox>,
            email: <Checkbox value='55556666'></Checkbox>
        }];

        const pointsColumns = [{
            title: '测点',
            dataIndex: 'points'
        },{
            title: '报警规则',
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
                    <Row className='v-form-container-sm'>
                      <Col span='4'>{lang.alarmName}</Col>
                      <Col span='16'>
                          <Input/>
                      </Col>
                    </Row>
                    <Row className='v-form-container-lg'>
                        <Col span='2'>{lang.alarmUser}</Col>
                        <Col span='10'>
                            <Table pagination={false} columns={usersColumns} scroll={{x:true,y:200}} dataSource={usersDataSource}></Table>
                        </Col>
                    </Row>
                    <Row className='v-form-container-lg'>
                        <Col span='2'>{lang.monitoringPoints}</Col>
                        <Col span='10'>
                            <Table pagination={false} columns={pointsColumns} scroll={{x:true,y:200}} dataSource={pointsDataSource}></Table>
                            <AlarmSettingModal visible={visible} onShowModal={this.handleShowAlarmSettingModal.bind(this)}></AlarmSettingModal>
                        </Col>
                    </Row>
                    <Row className='v-form-container-sm'>
                        <Col span='4'>{lang.alarmRule}</Col>
                        <Col span='16'>
                            以上测点中触发<InputNumber />个即报警
                        </Col>
                    </Row>
                </div>
            </div>
        )
    }

    settingPoint(data){
        this.setState({
            visible: true
        });
        console.log('data',data);
    }

    handleShowAlarmSettingModal(visible){
        this.setState({
            visible: visible
        });
    }
}

export default reduxUtility.connectComponent({
    component: AlarmSettingPage,
    stateProps: [
        'lang'
    ],
    actionProps: []
});