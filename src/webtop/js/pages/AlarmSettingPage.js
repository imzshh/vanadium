/**
 * Created by Administrator on 2016-7-8.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtopUtility from '../utilities/webtopUtility';
import {Menu,Modal,Button,Tooltip,Form,Input,InputNumber,Card,Table,Checkbox,Row,Col,message} from 'antd';

const confirm = Modal.confirm;

import AlarmConditionModal from '../components/AlarmConditionModal';
import SelectPointsForm from '../components/SelectPointsForm';
import SelectUsersModal from '../components/SelectUsersModal';

import * as alarmApi from '../apis/alarmEventsApi';

class AlarmSettingPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            AlarmConditionModal: Form.create()(AlarmConditionModal),
            visible: false,
            pointData: null,
            conditions: [],
            pointsModalVisible: false,
            usersModalVisible: false,
            pointIndex: null,
            pointIds: null,
            userIndex: null,
            userId: null,
            name: '',
            disabled: false,
            alarmRules: [],
            minAbnormalTargetsCount: null,
            followers: [],
            searchValue: ''
        };
    }

    render(){
        const {lang,appState} = this.props;
        const {partId,alarmId} = this.props.params;
        const isLite = webtopUtility.isLiteApp(appState);
        let menuNodes = [];
        const {visible,followers,conditions,minAbnormalTargetsCount,alarmRules,name,
            pointsModalVisible,usersModalVisible,pointData,searchValue,AlarmConditionModal} = this.state;
        if(alarmRules){
            alarmRules.map((item) => {
                if(searchValue){
                    let name = (item.name).toUpperCase();
                    let valueUp = searchValue.toUpperCase();
                    if(name.indexOf(valueUp) != -1 || alarmId == item.id){
                        menuNodes.push(<Menu.Item key={item.id}>{item.name}</Menu.Item>);
                    }
                }else{
                    menuNodes.push(<Menu.Item key={item.id}>{item.name}</Menu.Item>);
                }
            });
        }
        let usersColumns = [{
            title: lang.users,
            dataIndex: 'memberName',
            width: 300
        },{
            title: lang.smsNotification,
            render: (text,data,index) => {
                let checked = false;
                if(data.channels.indexOf('sms') != -1){
                    checked = true;
                }
                return <Checkbox value='sms' checked={checked} onChange={this.handleSMSCheckBoxChange.bind(this,data)}></Checkbox>
            },
            width: 100
        },{
            title: lang.emailNotification,
            render: (text,data,index) => {
                let checked = false;
                if(data.channels.indexOf('email') != -1){
                    checked = true;
                }
                return <Checkbox value='email' checked={checked} onChange={this.handleEmailCheckBoxChange.bind(this,data)}></Checkbox>
            },
            width: 100
        }];
        if(isLite){
            usersColumns = [
                {
                    title: lang.users,
                    dataIndex: 'memberName',
                    width: 500
                }
            ];
        }

        let userData = [];
        if(followers){
            followers.forEach(user => {
                let obj = {
                    key: user.memberId,
                    memberName: user.memberName
                };
                if(!isLite){
                    obj.channels = user.channels;
                }
                userData.push(obj);
            });
        }

        const pointsColumns = [{
            title: lang.monitoring,
            dataIndex: 'pointName',
            width: 150
        },{
            title: lang.alarmCondition,
            dataIndex: 'alarmRule',
            render: (text,data,index)=> {
                return <Tooltip title={data.alarmRule}>
                    <span className="v-text-overflow" style={{width: 200}}>{data.alarmRule}</span>
                </Tooltip>;
            },
            width: 250
        },{
            title: lang.operation,
            render: (text,data,index) => {
                return <span>
                    <a onClick={this.handleSettingPoint.bind(this,data,index)}>{lang.setting}</a>
                    <span className="ant-divider"></span>
                    <a onClick={this.handleDeletePoint.bind(this,data,index)}>{lang.delete}</a>
                </span>
            },
            width: 100
        }];
        let pointsDataSource = [];
        if(conditions){
            conditions.forEach(point => {
                let alarmRule = this.alarmConditionDescription(point);
                let pointName = this.getPointName(point.targetId);
                let obj = {
                    key: point.targetId,
                    point: point,
                    alarmRule: alarmRule,
                    pointName: pointName
                };
                pointsDataSource.push(obj);
            });
        }
        let leftNavStyle = 'v-hide-div',leftNavNoData = 'v-no-data-prompt';
        if(alarmRules && alarmRules.length){
            leftNavStyle = '';
            leftNavNoData = 'v-hide-div';
        }
        let usersTableParams = {
            columns: usersColumns,
            dataSource: []
        },pointsTableParams = {
            columns: pointsColumns,
            dataSource: []
        };
        if(userData && userData.length){
            usersTableParams = {
                columns: usersColumns,
                dataSource: userData,
                bodyStyle: {height: 200},
                scroll: {x:false,y:200}
            };
        }
        if(pointsDataSource && pointsDataSource.length){
            pointsTableParams = {
                columns: pointsColumns,
                dataSource: pointsDataSource,
                bodyStyle: {height: 200},
                scroll: {x:false,y:200}
            };
        }

        const addUsersBtnStyle = userData && userData.length ? {marginLeft: '60px'} : null;
        const addPointsBtnStyle = pointsDataSource && pointsDataSource.length ? {marginLeft: '60px'} : null;
        return (
            <div>
                <div className='v-alarm-left-nav'>
                    <div className="v-alarm-btn">
                        <div className="v-toolbar">
                            <Button onClick={this.handleAddAlarm.bind(this)}>{lang.add}</Button>
                            <Button onClick={this.handleDeleteAlarm.bind(this)}>{lang.delete}</Button>
                        </div>
                    </div>
                    <div className="v-alarm-search-input">
                        <Input id="largeInput" size="large" placeholder={lang.query} value={searchValue} className="v-input-no-left-right-border"
                               onChange={this.handleSearchChanged.bind(this)}/>
                    </div>
                    <div className="v-alarm-list">
                        <div className={leftNavNoData}>{lang.noData}</div>
                        <div className={leftNavStyle}>
                            <Menu selectedKeys={[alarmId]} onClick={this.handleSelectedMenuNode.bind(this)}>
                                {menuNodes}
                            </Menu>
                        </div>
                    </div>
                </div>
                <div className='v-alarm-right-content'>
                    <ul className='v-show-ul'>
                        <li className='v-alarm-form-item-title'>{lang.alarmName}</li>
                        <li>
                            <Input style={{width:300}} value={name} onChange={this.handleNameChange.bind(this)}/>
                        </li><br/>
                        <li className='v-font-ver-top v-alarm-form-item-title'>{lang.informUser}</li>
                        {
                            userData && userData.length ?
                                <li>
                                    <Card className='v-table-no-border-bottom'>
                                        <Table pagination={false} size="middle" style={{height:"auto",margin: '-24px'}} {...usersTableParams}/>
                                    </Card>
                                </li> : ''
                        }

                        {
                            userData && userData.length ? <br/> : ''
                        }
                        <li className='v-font-ver-top' style={addUsersBtnStyle}>
                            <Button onClick={this.handleAddUsers.bind(this)}>{lang.addUsers}</Button>
                            <SelectUsersModal onChange={this.getUserList.bind(this)} visible={usersModalVisible} onShowModal={this.handleShowOrHideUserModal.bind(this)}></SelectUsersModal>
                        </li>
                        <br/>
                        <li className='v-font-ver-top v-alarm-form-item-title'>{lang.monitoringPoints}</li>
                        {
                            pointsDataSource && pointsDataSource.length ?
                                <li style={{width:'auto'}}>
                                    <Card className='v-table-no-border-bottom'>
                                        <Table pagination={false} size="middle" style={{height:"auto",margin: '-24px'}} {...pointsTableParams}/>
                                    </Card>
                                </li> : ''
                        }

                        {
                            pointsDataSource && pointsDataSource.length ? <br/> : ''
                        }
                        <li className='v-font-ver-top' style={addPointsBtnStyle}>
                            <Button onClick={this.handleAddPoints.bind(this)}>{lang.addPoints}</Button>
                            <SelectPointsForm visible={pointsModalVisible} onShowModal={this.handleDisplayPointsSelectedModal.bind(this)}
                                              partId={partId} onSelect={this.handleSelectedPointsSure.bind(this)}/>
                            <AlarmConditionModal visible={visible} onShowModal={this.handleShowAlarmSettingModal.bind(this)} data={pointData}
                                                 onChange={this.getAlarmSettingFormValues.bind(this)}></AlarmConditionModal>
                        </li>
                        <br/>
                        <li className='v-alarm-form-item-title'></li>
                        <li>
                            {lang.inThePointsOfAbove} {lang.trigger}<InputNumber style={{margin:'5px 5px'}} value={minAbnormalTargetsCount} onChange={this.minAbnormalTargetsCountChange.bind(this)}/>{lang.pcs} {lang.immediate} {lang.alarm}
                        </li><br/>
                        <li>
                            <Button style={{marginLeft: '60px'}} type="primary" onClick={this.handleSaveAlarmSetting.bind(this)}>{lang.save}</Button>
                        </li>
                    </ul>
                </div>
            </div>
        )
    }

    componentDidMount(){
        const {alarmId} = this.props.params;
        this.isMountedFlag = true;
        this.getAlarmRules();
        if(alarmId){
            this.getAlarmRuleDetails(alarmId);
        }
    }

    componentDidUpdate(nextProps,nextState){
        const {alarmId} = this.props.params;
        if(alarmId != nextProps.params.alarmId){
            alarmId && this.getAlarmRuleDetails(alarmId);
            !alarmId && this.setState({
                conditions: [],
                pointData: null,
                pointIndex: null,
                pointIds: null,
                userIndex: null,
                userIds: null,
                name: '',
                disabled: false,
                minAbnormalTargetsCount: null,
                followers: []
            });
        }
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    handleSearchChanged(e){
        this.setState({
            searchValue: e.target.value
        });
    }

    getPointName(id){
        const {partId} = this.props.params;
        if(!partId){
            return null;
        }
        const {parts} = this.props;
        const model = parts.getById(partId);
        let dimensions = [];
        if(model){
            dimensions = model.get('dimensions');
        }
        let pointName = '';
        if(dimensions && dimensions.count()){
            dimensions.forEach(dimension => {
                let featureName = dimension.get('code');
                if(dimension.get('id') == id){
                    pointName = featureName;
                }
            });
        }
        return pointName;
    }

    alarmConditionDescription(point){
        let description = '';
        const {lang} = this.props;
        if(point){
            if(point.category == 'sixSigma'){
                description = `${lang.alarmType}：${lang.sixSigmaAlarm}；6sigma${lang.settingValue}：${point.detail.limit}；${lang.samplesCount}：${point.detail.amountOfCycles}`;
            }else if(point.category == 'deviation'){
                let upperLimit = point.detail.upperLimitCode;
                let lowerLimit = point.detail.lowerLimitCode;
                let repetition = `${lang.once}${lang.trigger}${lang.immediate}${lang.warn}`;
                if(!upperLimit){
                    upperLimit = point.detail.upperLimit;
                }
                if(!lowerLimit){
                    lowerLimit = point.detail.lowerLimit;
                }
                if(point.detail.recurrence == point.detail.backtracking){
                    if(point.detail.backtracking != 1){
                        repetition = `${lang.continuous}${lang.trigger}${point.detail.backtracking}${lang.frequency}${lang.immediate}${lang.warn}`;
                    }else{
                        repetition = `${lang.continuous}${point.detail.backtracking}${lang.frequency}${lang.in}，${lang.trigger}${point.detail.recurrence}${lang.frequency}${lang.immediate}${lang.warn}`;
                    }
                }
                description = `${lang.alarmType}：${lang.deviationAlarm}；${lang.upperLimit}：${upperLimit}；${lang.lowerLimit}：${lowerLimit}；${repetition}`;
            }else if(point.category == "distribution"){
                description = `${lang.alarmType}：${lang.percentageAlarm}；${lang.percentage}${lang.settingValue}：${point.detail.limit}；${lang.samplesCount}：${point.detail.amountOfCycles}`;
            }else if(point.category == "average"){
                let centerLine = ``;
                if(point.detail.groupBy == 'amount'){
                    let groupMethod = '';
                    if(point.detail.groupMethod == 'moving'){
                        groupMethod = lang.calculateOfMove;
                    }else if(point.detail.groupMethod == 'segmented'){
                        groupMethod = lang.sectionalizedCalculate;
                    }
                    centerLine = `${lang.centreLine}${lang.statisticType}：${groupMethod}；${lang.samplesCount}：${point.detail.capacityOfGroup}`;
                }else if(point.detail.groupBy == 'period'){
                    centerLine = `${lang.centreLine}${lang.statisticPeriod}：${point.detail.periodType}`;
                }
                description = centerLine ? `${lang.alarmType}：${lang.centreLineAlarm}；${centerLine}；${lang.alarmValue}：${point.detail.limit || 0}` :
                    `${lang.alarmType}：${lang.centreLineAlarm}；${lang.alarmValue}：${point.detail.limit}`;
            }else if(point.category == "processControl"){
                description = `${lang.alarmType}：${lang.centreLineAlarm}；${lang.processControlAlarm}`;
            }
        }
        return description;
    }

    handleAddAlarm(){
        const {partId} = this.props.params;
        this.context.router.push(`/parts/${partId}/partSetting/alarmSetting`);
    }

    handleDeleteAlarm(){
        const {lang} = this.props;
        const {partId,alarmId} = this.props.params;
        const {name} = this.state;
        if(!alarmId){
            return;
        }
        confirm({
            title: lang.sureDeleteAlarm(name),
            onOk:() => {
                alarmApi.deleteAlarmRule(alarmId).then(({request,body}) => {
                    message.success(lang.deletedSuccessfully);
                }).then(() => {
                    this.context.router.push(`/parts/${partId}/partSetting/alarmSetting`);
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
        const {partId,alarmId} = this.props.params;
        if(e.key && e.key != alarmId){
            this.context.router.push(`/parts/${partId}/partSetting/alarmSetting/${e.key}`);
        }
    }

    handleSelectedPointsSure(keys){
        if(keys && keys.length){
            this.setState({
                pointIds: keys,
                pointData: null,
                pointIndex: null,
                AlarmConditionModal: Form.create()(AlarmConditionModal),
                visible: true
            });
        }
    }

    handleDisplayPointsSelectedModal(visible){
        this.setState({
            pointsModalVisible: visible
        });
    }

    getAlarmRuleDetails(alarmRuleId){
        alarmApi.detailsAlarmRule(alarmRuleId).then(({request,body}) => {
            const data = body.alarmRule;
            if(this.isMountedFlag){
                this.setState({
                    name: data.name,
                    disabled: data.disabled,
                    followers: data.followers || [],
                    conditions: data.conditions || [],
                    minAbnormalTargetsCount: data.detail.minAbnormalTargetsCount || ''
                });
            }
        }).catch(err => {
            this.props.setError(err);
        });
    }

    getAlarmRules(){
        const {lang} = this.props;
        const {partId} = this.props.params;
        if(!partId){
            message.error(lang.noSelectedPart);
            return;
        }
        alarmApi.listAlarmRules(partId).then(({request,body}) => {
            if(this.isMountedFlag){
                this.setState({
                    alarmRules: body.alarmRules
                });
            }
        }).catch(err => {
            this.props.setError(err);
        });
    }

    handleSettingPoint(data,index){
        this.setState({
            AlarmConditionModal: Form.create()(AlarmConditionModal),
            visible: true,
            pointData: data.point,
            pointIndex: data.key,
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
        const {appState} = this.props;
        const {followers} = this.state;
        const isLite = webtopUtility.isLiteApp(appState);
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
                if(isLite){
                    obj.channels = "email";
                }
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
        if(pointIndex){
            list.forEach((item,index) => {
                if(item.targetId == pointIndex){
                    if(item.category != data.category){
                        item.category = data.category;
                    }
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
        const {partId,alarmId} = this.props.params;
        if(!partId){
            message.error(lang.noSelectedPart);
            return;
        }
        const {conditions,followers,minAbnormalTargetsCount,name} = this.state;
        let options = {
            alarmRule: {
                targetType: "Model",
                targetId: parseInt(partId),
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
        if(alarmId){
            alarmApi.updateAlarmSetting(options,alarmId).then(({request,body}) => {
                message.success(lang.editSuccessfully);
                if(this.isMountedFlag){
                    this.setState({
                        pointData: null
                    });
                }
                }).then(() => {
                    this.getAlarmRules();
                }).catch(err => {
                    this.props.setError(err);
                });
        }
        else{
                alarmApi.saveAlarmSetting(options).then(({request,body}) => {
                message.success(lang.saveSuccess);
                if(this.isMountedFlag){
                    this.setState({
                        pointData: null
                    });
                }
                }).then(() => {
                    this.getAlarmRules();
                }).catch(err => {
                    this.props.setError(err);
                });
        }
    }
}

AlarmSettingPage.contextTypes = {
    router: PropTypes.object.isRequired
};

export default reduxUtility.connectComponent({
    component: AlarmSettingPage,
    stateProps: [
        'lang',
        'appState',
        'dimensions',
        'parts',
        'regions'
    ],
    actionProps: [
        'setError',
        'getModelDetailRequest'
    ]
});