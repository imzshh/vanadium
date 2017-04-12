/**
 * Created by benyue.liu on 2017/4/12.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import DateTime from '../utilities/DateTime';
import * as notificationApi from '../apis/notificationApi';
import AlarmNotificationDetails from '../components/AlarmNotificationDetails';
import {Button,Menu,Icon,Modal,message} from 'antd';

class NotificationDetailsPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            notification: null
        };
    }

    render(){
        const {lang} = this.props;
        const {notification} = this.state;
        const {type} = notification || {};
        let modalContent = '';
        if(type == 'CycleAlarmDetectionReportCreated'){
            modalContent = <AlarmNotificationDetails params={notification} onSet={this.handleSetNotificationState.bind(this)}/>;
        }
        return (
            <div className="v-right-center">
                {modalContent}
            </div>
        )
    }

    componentDidMount() {
        this.getCurrentNotification();
    }

    handleSetNotificationState(){
        const {setError,params} = this.props;
        const {notificationId} = params || {};
        if(!notificationId){
            return;
        }
        const options = {
            notificationId: notificationId,
            state: 2
        };
        notificationApi.setNotificationState(options).then(({response,body}) => {

        }).then(() => {
            this.getNotificationsData(1);
        }).catch(err => {
            setError && setError(err);
        });
    }

    getNotificationsData(){
        const {listNotificationsRequest} = this.props;
        const options = {
            category: '',
            state: 1,
            pageNum: 1,
            pageSize: 50,
        };
        listNotificationsRequest && listNotificationsRequest(options);
    }

    getCurrentNotification(){
        const {notificationId,setError} = this.props.params || {};
        if(!notificationId){
            return;
        }
        const options = {
            notificationId: notificationId
        };
        notificationApi.getNotification(options).then(({response,body}) => {
            this.setState({
                notification: body.notification
            });
        }).catch(err => {
            setError && setError(err);
        });
    }
}

export default reduxUtility.connectComponent({
    component: NotificationDetailsPage,
    stateProps: [
        'lang',
        'appState',
        'notifications',
        'unreadNotifications'
    ],
    actionProps: [
        'setError',
        'listNotificationsRequest'
    ]
});