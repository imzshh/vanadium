/**
 * Created by benyue.liu on 2017/4/10.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import DateTime from '../utilities/DateTime';
import * as webtopUtility from '../utilities/webtopUtility';
import AlarmNotificationDetails from './AlarmNotificationDetails';
import {Button,Menu,Icon,Modal,message} from 'antd';

class NotificationDetailsModal extends Component {

    constructor(props){
        super(props);
        this.state = {

        };
    }

    render(){
        const {lang,visible,params} = this.props;

        return (
            <Modal maskClosable={false} visible={visible} title={"报警通知"} footer={null}
                   onOk={this.handleOkModal.bind(this)} onCancel={this.handleHideModal.bind(this)} >
                <div className="v-notification-details">
                    <AlarmNotificationDetails params={params}/>
                </div>
            </Modal>
        )
    }

    componentDidMount() {

    }

    handleOkModal(){
        const {onOk} = this.props;
        onOk && onOk();
    }

    handleHideModal(){
        const {onCancel} = this.props;
        onCancel && onCancel();
    }
}

export default reduxUtility.connectComponent({
    component: NotificationDetailsModal,
    stateProps: [
        'lang',
        'appState',
        'notifications',
        'readNotifications',
        'unreadNotifications'
    ],
    actionProps: [
        'setError',
        'listNotificationsRequest'
    ]
});