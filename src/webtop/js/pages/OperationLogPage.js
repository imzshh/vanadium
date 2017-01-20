/**
 * Created by spicy on 2017/01/27.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import DateTime from '../utilities/DateTime';
import {Modal,Timeline,Form,DatePicker,Select,Button,message} from 'antd';
import moment from "moment";
import * as userApi from '../apis/usersApi';
import * as OperationLogApi from '../apis/OperationLogApi';
import OperationLogDetailModal from '../components/OperationLogDetailModal';

const confirm = Modal.confirm;
const FormItem = Form.Item;
const Option = Select.Option;

class OperationLogPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            timeFrom : (new DateTime()).addDays(-7),
            timeTo : new Date(),
            users : "",
            operatorId : "",
            operationLogs : [],
            operationLogDetailVisible : false,
            operationLogDetail : "",
            operationLogType : "",
            isLoading :false,
           };
    }
    
    render(){
        const {lang} = this.props;
        let {timeFrom,timeTo,operatorId, operationLogs, users,operationLogDetailVisible,operationLogDetail,operationLogType} = this.state;
        const dateFormat = "YYYY-MM-DD";
        const formItemLayout = {
                labelCol: { span: 8 },
                wrapperCol: { span: 12}
            };
        let operators = [];
        if(users){
            users.forEach(user => {
                let value = user.id +'';
                let key = "user" + user.id;
                let obj = <Option key={key} value={value}>{user.name}</Option>
                operators.push(obj);
            });
        }
        let operationLogsOfTimeline = [];
        if(operationLogs){
            operationLogs.forEach(item => {
                let action = item.action.substring(0, 6).toLowerCase();
                let targetName = '';
                if(action == "create"){
                    targetName = item.detail.afterModifyObject.name ? item.detail.afterModifyObject.name : '';
                }
                else if(action == "update"){
                    targetName = item.detail.afterModifyObject ? item.detail.afterModifyObject.name : '';
                }
                else if(action == "remove"){
                    targetName = item.detail.beforeModifyObject ? item.detail.beforeModifyObject.name : '';
                }
                else if(action == "delete"){
                    targetName = item.detail.beforeModifyObject ? item.detail.beforeModifyObject.name : '';
                }
                let targetType = item.targetType.toLowerCase();
                if(targetType == "systemsettings"){
                    targetType = "systemSettings";
                }
                else if(targetType == "alarmrule"){
                    targetType = "alarmRule";
                }
                let key = "OperationLog"+item.id;
                let value = item.id + '';
                let operation = {
                    operatorName:item.operator.name,
                    operatedAt:DateTime.parse(item.operatedAt).toString(),
                    action:lang[action],
                    targetType:lang[targetType],
                    targetName:targetName || '',
                }
                let obj = <Timeline.Item key={key} value={value}>
                            <div>{lang.operationLogAction(operation)}</div>
                            <a onClick={() => {this.getOperationDetail(value)}}>{lang.seeDetail}</a>
                          </Timeline.Item>
                operationLogsOfTimeline.push(obj);
            });
        }
        return (
            <div>
                <div className='v-operationLog-formItem'>
                    <div className='v-operationLog-btn'>
                        <div className="v-query-btn">
                            <Button type="primary" loading={this.state.isLoading} onClick={this.getOperationLogList.bind(this)}>{lang.query}</Button>
                        </div>
                    </div>
                    <FormItem {...formItemLayout} label={lang.beginTime}>
                        <DatePicker format={dateFormat} value={timeFrom ? moment(timeFrom,dateFormat) : null} onChange={this.handleStartTimeChange.bind(this)}/>
                    </FormItem>
                    <FormItem {...formItemLayout} label={lang.endTime}>
                        <DatePicker format={dateFormat} value={timeTo ? moment(timeTo,dateFormat) : null} onChange={this.handleEndTimeChange.bind(this)}/>
                    </FormItem>
                    <FormItem {...formItemLayout} label={lang.operator}>
                        <Select value={operatorId} onChange={this.handleOperatorIdChange.bind(this)}>
                            {operators}
                        </Select>
                    </FormItem>
                </div>
                <div className='v-operationLog-Timeline'>
                    <OperationLogDetailModal visible={operationLogDetailVisible} operationLogDetail={operationLogDetail} operationLogType={operationLogType} onIsShowModal={this.handleIsShowOperationLogDetailModal.bind(this)}/>
                    <Timeline>
                        {operationLogsOfTimeline}
                    </Timeline>
                </div>    
            </div>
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
        this.getOperationLogList();
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    getOperationLogList(){
        const {timeFrom, timeTo, operatorId} = this.state;
        this.setState({
                isLoading :true,
            });
        let option = {
            timeFrom : timeFrom,
            timeTo : timeTo,
            operatorId : operatorId,
            category : "DCAS",
        }
        OperationLogApi.listOperationLogs(option).then(({request,body}) => {
            if(this.isMountedFlag){
                this.setState({
                    operationLogs: body.operationLogs,
                    isLoading :false,
                });
            }
        }).catch(err => {
            this.setState({
                isLoading :false,
            });
            message.error(err.message);
        });
    }

    getOperationDetail(value){
        const {operationLogs} = this.state;
        operationLogs.forEach(item => {
            if(item.id.toString() == value){
                this.setState({
                    operationLogDetail: item.detail,
                    operationLogDetailVisible : true,
                    operationLogType : item.targetType,
                });
            }
        });
    }

    handleOperatorIdChange(value){
        this.setState({
            operatorId: value
        });
    }

    handleIsShowOperationLogDetailModal(visible){
        this.setState({
                operationLogDetailVisible: visible
            });
    }

    handleStartTimeChange(date,dateString){
        this.setState({
            timeFrom: dateString
        });
    }

    handleEndTimeChange(date,dateString){
        this.setState({
            timeTo: dateString
        });
    }
}

export default reduxUtility.connectComponent({
    component: OperationLogPage,
    stateProps: [
        'lang',
    ],
    actionProps: [
        'setError'
    ]
});