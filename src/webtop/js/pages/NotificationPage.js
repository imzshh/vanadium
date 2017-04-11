/**
 * Created by benyue.liu on 2017/4/4.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import DateTime from '../utilities/DateTime';
import * as webtopUtility from '../utilities/webtopUtility';
import NotificationDetailsModal from '../components/NotificationDetailsModal';
import {Button,Menu,Icon,message} from 'antd';
const SubMenu = Menu.SubMenu;

class NotificationPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            notificationList: null,
            notificationState: 0,
            pageNum: 1,
            pageSize: 50,
            totalCount: 0,
            detailsVisible: false,
            notificationItem: null
        };
    }

    render(){
        const {lang} = this.props;
        const {detailsVisible,notificationItem,notificationState} = this.state;
        let key = 'all';
        switch (notificationState){
            case 0:
                key = 'all';
                break;
            case 1:
                key = 'unread';
                break;
            case 2:
                key = 'read';
                break;
        }
        const notificationItems = this.parseNotificationList();
        return (
            <div className="v-app-wrap">
                <div className="v-main-container">
                    <div className="v-notification-left-nav">
                        <Menu selectedKeys={[key]} onClick={this.handleSelectNotificationState.bind(this)}>
                            <Menu.Item key='all'>
                                <Icon type="notification" />{lang.allNotifications}
                            </Menu.Item>
                            <Menu.Item key='read'>
                                <Icon type="inbox" />{lang.readNotifications}
                            </Menu.Item>
                            <Menu.Item key='unread'>
                                <Icon type="mail" />{lang.unreadNotifications}
                            </Menu.Item>
                        </Menu>
                    </div>
                    <ul className="v-right-content">
                        {notificationItems}
                    </ul>
                    <NotificationDetailsModal visible={detailsVisible} params={notificationItem}
                                              onCancel={this.handleHideNotificationDetailsModal.bind(this)}/>
                </div>
            </div>
        )
    }

    componentDidMount(){
        const {notificationState,pageNum} = this.state;
        this.getNotificationsData(notificationState,pageNum);
    }

    componentWillReceiveProps(nextProps){
        const {notifications,unreadNotifications,readNotifications} = nextProps;
        const isUpdate = notifications != this.props.notifications ||
            unreadNotifications != this.props.unreadNotifications ||
            readNotifications != this.props.readNotifications;
        if(isUpdate){
            const {notificationState} = this.state;
            let notificationList = null;
            switch (notificationState){
                case 0:
                    notifications && (notificationList = notifications.list);
                    break;
                case 1:
                    unreadNotifications && (notificationList = unreadNotifications.list);
                    break;
                case 2:
                    readNotifications && (notificationList = readNotifications.list);
                    break;
            }
            const {pageNum,totalCount} = notifications || {};
            this.setState({
                pageNum: pageNum || 1,
                totalCount: totalCount || 0,
                notificationList: notificationList
            });
        }
    }

    handleSelectNotificationState(item){
        let state = 0;
        switch (item.key){
            case 'read':
                state = 2;
                break;
            case 'unread':
                state = 1;
                break;
        }
        this.setState({
            notificationState: state
        },() => {
            this.getNotificationsData(state,1);
        });
    }

    parseNotificationList(){
        const {notificationList} = this.state;
        const notificationItems = [];
        notificationList && notificationList.forEach(item => {
            const createdAt = item.createdAt ? DateTime.parse(item.createdAt).toString() : '';
            const {title,description} = item.detail || {};
            let iconType = "inbox";
            if(item.state == 1){
                iconType = "mail";
            }
            notificationItems.push(<li key={item.id} className="v-notification-item" onClick={() => this.handleViewNotificationDetailsClick(item)}>
                <span style={{fontSize: '15px'}}><Icon type={iconType} /></span>
                <span style={{margin: '0 10px'}}>{title}</span>
                <span style={{margin: '0 10px'}}>{description}</span>
                <span style={{margin: '0 10px',float: 'right'}}>{createdAt}</span>
            </li>);
        });
        return notificationItems;
    }

    handleViewNotificationDetailsClick(item){
        if(item){
            this.setState({
                detailsVisible: true,
                notificationItem: item
            });
        }
    }

    handleHideNotificationDetailsModal(){
        this.setState({
            detailsVisible: false,
            notificationItem: null
        });
    }

    getNotificationsData(state,pageNum){
        const {listNotificationsRequest} = this.props;
        const {pageSize} = this.state;
        const options = {
            category: '',
            state: state || 0,
            pageNum: pageNum || 1,
            pageSize: pageSize || 50,
        };
        listNotificationsRequest && listNotificationsRequest(options);
    }
}

export default reduxUtility.connectComponent({
    component: NotificationPage,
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