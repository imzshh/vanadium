/**
 * Created by Administrator on 2016-7-8.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Menu,Modal,Button,Input,InputNumber,Card,Table,Checkbox,Row,Col,message} from 'antd';

const confirm = Modal.confirm;

import AlarmConditionModal from '../components/AlarmConditionModal';
import SelectPointsForm from '../components/SelectPointsForm';
import SelectUsersModal from '../components/SelectUsersModal';

import * as alarmApi from '../apis/alarmEventsApi';

class AlarmSettingPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            visible: false,
            pointData: null,
            conditions: [],
            pointsModalVisible: false,
            usersModalVisible: false,
            pointIndex: null,
            pointIds: null,
            userIndex: null,
            userId: null,
            current: '',
            name: '',
            disabled: false,
            alarmRules: null,
            minAbnormalTargetsCount: null,
            followers: []
        }
    }

    render(){
        const {lang} = this.props;
        const {partId} = this.props.params;
        const {visible,followers,conditions,minAbnormalTargetsCount,alarmRules,current,name,pointsModalVisible,usersModalVisible,pointData} = this.state;
        let menuNodes = [];
        if(alarmRules){
            alarmRules.map((item) => {
                menuNodes.push(<Menu.Item key={item.id}>{item.name}</Menu.Item>);
            });
        }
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

        let userData = [];
        if(followers){
            followers.forEach(user => {
                let obj = {
                    key: user.memberId,
                    channels: user.channels,
                    memberName: user.memberName
                };
                userData.push(obj);
            });
        }

        const pointsColumns = [{
            title: '测点',
            dataIndex: 'pointName'
        },{
            title: '报警条件',
            dataIndex: 'alarmRule'
        },{
            title: '操作',
            render: (text,data,index) => {
                return <span>
                    <a onClick={this.handleSettingPoint.bind(this,data,index)}>设置</a>
                    <span className="ant-divider"></span>
                    <a onClick={this.handleDeletePoint.bind(this,data,index)}>删除</a>
                </span>
            }
        }];

        let pointsDataSource = [];
        if(conditions){
            conditions.forEach(point => {
                console.log('point',point);
                let pointName = this.getPointName(point.targetId);
                let obj = {
                    key: point.targetId,
                    point: point,
                    alarmRule: 'hshshshshsh',
                    pointName: pointName
                };
                pointsDataSource.push(obj);
            });
        }

        return (
            <div className='v-chart-container'>
                <div className='v-left-form v-nav-no-border-right'>
                    <Menu style={{margin: '10px auto',textAlign: 'center'}} selectedKeys={[current]} onClick={this.handleSelectedMenuNode.bind(this)}>
                        {menuNodes}
                    </Menu>
                </div>
                <div className='v-right-chart-top-tools'>
                    <div className='v-toolbar'>
                        <Button onClick={this.handleAddAlarm.bind(this)}>{lang.add}</Button>
                        <Button onClick={this.handleDeleteAlarm.bind(this)}>{lang.delete}</Button>
                    </div>
                </div>
                <div className='v-right-chart-content'>
                    <ul className='v-show-ul'>
                        <li className='v-alarm-form-item-title'>{lang.alarmName}</li>
                        <li>
                            <Input style={{width:300}} value={name} onChange={this.handleNameChange.bind(this)}/>
                        </li><br/>
                        <li className='v-font-ver-top v-alarm-form-item-title'>{lang.alarmUser}</li>
                        <li>
                            <Card className='v-table-no-border-bottom'>
                                <Table pagination={false} style={{width:500,margin: '-24px'}} columns={usersColumns} scroll={{x:true,y:200}} dataSource={userData}></Table>
                            </Card>
                        </li>
                        <li className='v-font-ver-top'>
                            <Button onClick={this.handleAddUsers.bind(this)}>{lang.addUsers}</Button>
                            <SelectUsersModal onChange={this.getUserList.bind(this)} visible={usersModalVisible} onShowModal={this.handleShowOrHideUserModal.bind(this)}></SelectUsersModal>
                        </li>
                        <br/>
                        <li className='v-font-ver-top v-alarm-form-item-title'>{lang.monitoringPoints}</li>
                        <li>
                            <Card className='v-table-no-border-bottom'>
                                <Table pagination={false} style={{width:500,margin: '-24px'}} columns={pointsColumns} scroll={{x:true,y:200}} dataSource={pointsDataSource}></Table>
                            </Card>
                            <AlarmConditionModal visible={visible} onShowModal={this.handleShowAlarmSettingModal.bind(this)} data={pointData}
                                                 onChange={this.getAlarmSettingFormValues.bind(this)}></AlarmConditionModal>
                        </li>
                        <li className='v-font-ver-top'>
                            <Button onClick={this.handleAddPoints.bind(this)}>{lang.addPoints}</Button>
                            <SelectPointsForm pointsVisible={pointsModalVisible} lang={lang} onDisplay={this.handleDisplayPointsSelectedModal.bind(this)}
                                              partId={partId} onSelectPoints={this.handleSelectedPointsSure.bind(this)}/>
                        </li>
                        <br/>
                        <li className='v-alarm-form-item-title'></li>
                        <li>
                            以上测点中触发<InputNumber style={{margin:'5px 5px'}} value={minAbnormalTargetsCount} onChange={this.minAbnormalTargetsCountChange.bind(this)}/>个即报警
                        </li><br/>
                        <li>
                            <Button style={{marginLeft: '260px'}} type="primary" onClick={this.handleSaveAlarmSetting.bind(this)}>{lang.save}</Button>
                        </li>
                    </ul>
                </div>
            </div>
        )
    }

    componentWillMount(){
        this.getAlarmRules();
    }

    componentWillReceiveProps(nextProps) {
        const {partId} = nextProps.params;
        const {models} = nextProps;
        if(partId && !isNaN(parseInt(partId))){
            const model = models.getById(partId);
            if(model){
                const features = model.get('features');
                if (!features) {
                    this.props.getModelDetailRequest({modelId:partId});
                }
            }
        }
    }

    getPointName(id){
        const {partId} = this.props.params;
        if(!partId || isNaN(parseInt(partId))){
            return null;
        }
        const {models} = this.props;
        const model = models.getById(partId);
        let features = [];
        if(model){
            features = model.get('features');
        }
        let pointName = '';
        if(features && features.length){
            features.forEach(feature => {
                let dimensions = feature.get('dimensions');
                dimensions.forEach(dimension => {
                    let featureName = feature.get('name');
                    if(dimension.get('code')){
                        featureName = feature.get('name') + '[' + dimension.get('code') + ']';
                    }
                    if(dimension.get('id') == id){
                        pointName = featureName;
                    }
                });
            });
        }
        return pointName;
    }

    handleAddAlarm(){
        this.setState({
            conditions: [],
            pointData: null,
            pointIndex: null,
            pointIds: null,
            userIndex: null,
            userIds: null,
            current: '',
            name: '',
            disabled: false,
            minAbnormalTargetsCount: null,
            followers: []
        });
    }

    handleDeleteAlarm(){
        const {lang} = this.props;
        const {current,name} = this.state;
        if(!current){
            return;
        }
        confirm({
            title: lang.sureDeleteAlarm(name),
            onOk:() => {
                alarmApi.deleteAlarmRule(current).then(({request,body}) => {
                    message.success(lang.deletedSuccessfully);
                }).then(() => {
                    this.getAlarmRules();
                }).catch(err => {
                    this.props.setError(err)
                });
            },
            onCancel:() =>{}
        });
    }

    handleAddPoints(){
        this.setState({
            pointsModalVisible: true
        });
    }

    handleAddUsers(){
        this.setState({
            usersModalVisible: true
        });
    }

    handleShowOrHideUserModal(visible){
        this.setState({
            usersModalVisible: visible
        });
    }

    handleNameChange(e){
        this.setState({
            name: e.target.value
        });
    }

    handleSelectedMenuNode(e){
        this.getAlarmRuleDetails(e.key);
        this.setState({
            current: e.key,
            pointData: null,
            pointIds: null,
            pointIndex: null
        });
    }

    handleSelectedPointsSure(keys){
        this.setState({
            pointIds: keys,
            pointData: null,
            pointIndex: null,
            visible: true
        });
    }

    handleDisplayPointsSelectedModal(visible){
        this.setState({
            pointsModalVisible: visible
        });
    }

    getAlarmRuleDetails(alarmRuleId){
        alarmApi.detailsAlarmRule(alarmRuleId).then(({request,body}) => {
            const data = body.alarmRule;
            this.setState({
                name: data.name,
                disabled: data.disabled,
                followers: data.followers || [],
                conditions: data.conditions || [],
                minAbnormalTargetsCount: data.minAbnormalTargetsCount || ''
            });
        }).catch(err => {
            this.props.setError(err);
        });
    }

    getAlarmRules(){
        const {lang} = this.props;
        const {partId} = this.props.params;
        if(!partId || isNaN(parseInt(partId))){
            message.error(lang.noSelectedPart);
            return;
        }
        alarmApi.listAlarmRules(partId).then(({request,body}) => {
            this.setState({
                alarmRules: body.alarmRules
            });
        }).catch(err => {
            this.props.setError(err);
        });
    }

    handleSettingPoint(data,index){
        this.setState({
            visible: true,
            pointData: data.point,
            pointIndex: index,
            pointIds: [data.key]
        });
    }

    handleDeletePoint(data,index){
        const {conditions} = this.state;
        let list = [];
        conditions.forEach((item,i) => {
            let isDelete = item.targetId == data.key && index == i;
            if(!isDelete){
                list.push(item);
            }
        });
        this.setState({
            pointData: null,
            conditions: list
        });
    }

    handleSMSCheckBoxChange(data){
        const {followers} = this.state;
        let users = [];
        if(followers && followers.length){
            users = [].concat(followers);
        }
        users.forEach(user => {
            if(user.memberId == data.key){
                let channels = user.channels;
                if(channels){
                    let list = channels.split(',');
                    if(list.indexOf('sms') != -1){
                        list.splice(list.indexOf('sms'),1);
                        user.channels = list.join();
                    }else{
                        list.unshift('sms');
                        user.channels = list.join();
                    }
                }else{
                    user.channels = 'sms';
                }
            }
        });
        this.setState({
            followers: users
        });
    }

    handleEmailCheckBoxChange(data){
        const {followers} = this.state;
        let users = [];
        if(followers && followers.length){
            users = [].concat(followers);
        }
        users.forEach(user => {
            if(user.memberId == data.key){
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
            followers: users
        });
    }

    getUserList(data){
        const {followers} = this.state;
        let list = [];
        if(followers && followers.length){
            list = [].concat(followers);
        }
        data.forEach(item => {
            let isExist = false;
            list.forEach(menu => {
                if(item.key == menu.memberId){
                    isExist = true;
                }
            });
            if(!isExist){
                let obj = {
                    memberType: "User",
                    memberId: item.key,
                    memberName: item.name,
                    channels: ""
                };
                list.push(obj);
            }
        });
        this.setState({
            followers: list
        });
    }

    getPointList(data){
        const {conditions,pointIndex,pointIds} = this.state;
        if(!pointIds || !pointIds.length){
            return;
        }
        let list = [];
        if(conditions && conditions.length){
            list = [].concat(conditions);
        }
        if(pointIndex !== null){
            list.forEach((item,index) => {
                if(item.targetId == pointIds[0] && index == pointIndex){
                    if(item.detail != data.data){
                        item.detail = data.data;
                    }
                }
            });
        }else{
            pointIds.forEach(item => {
                let obj = {
                    targetType: "Dimension",
                    targetId: item,
                    category: data.category,
                    detail: data.data,
                    disabled: false
                };
                list.push(obj);
            });
        }
        this.setState({
            conditions: list
        });
    }

    handleShowAlarmSettingModal(visible){
        this.setState({
            visible: visible
        });
    }

    getAlarmSettingFormValues(values){
        this.getPointList(values);
    }

    minAbnormalTargetsCountChange(value){
        this.setState({
            minAbnormalTargetsCount: value
        });
    }

    handleSaveAlarmSetting(){
        const {lang} = this.props;
        const {partId} = this.props.params;
        if(!partId || isNaN(parseInt(partId))){
            message.error(lang.noSelectedPart);
            return;
        }
        const {conditions,followers,minAbnormalTargetsCount,name} = this.state;
        let options = {
            alarmRule: {
                targetType: "Model",
                targetId: partId,
                category: "cycleDetect",
                name: name,
                conditions: conditions,
                detail: {
                    minAbnormalTargetsCount: minAbnormalTargetsCount
                },
                followers: followers,
                disabled: false
            }
        };
        alarmApi.saveAlarmSetting(options).then(({request,body}) => {
            message.success(lang.saveSuccess);
            this.setState({
                pointData: null
            });
        }).catch(err => {
            this.props.setError(err);
        });
    }
}

export default reduxUtility.connectComponent({
    component: AlarmSettingPage,
    stateProps: [
        'lang',
        'features',
        'models',
        'regions'
    ],
    actionProps: [
        'setError',
        'getModelDetailRequest'
    ]
});