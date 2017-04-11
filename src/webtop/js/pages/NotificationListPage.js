/**
 * Created by benyue.liu on 2017/4/11.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import DateTime from '../utilities/DateTime';
import * as notificationApi from '../apis/notificationApi';
import NotificationDetailsModal from '../components/NotificationDetailsModal';
import {Button,Menu,Icon,Pagination,message} from 'antd';
const SubMenu = Menu.SubMenu;

class NotificationListPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            detailsVisible: false,
            notificationItem: null
        };
        this.pageNum = 1;
        this.totalCount = 0;
        this.pageSize = 50;
    }

    render(){
        const {lang} = this.props;
        const {detailsVisible,notificationItem} = this.state;
        const notificationItems = this.parseNotificationList();
        console.log('this.pageNum',this.pageNum,this.totalCount,this.pageSize);
        return (
            <div>
                <ul className="v-right-content">
                    {notificationItems}
                </ul>
                <NotificationDetailsModal visible={detailsVisible} params={notificationItem}
                                          onSetState={this.handleSetNotificationState.bind(this)}
                                          onCancel={this.handleHideNotificationDetailsModal.bind(this)}/>
                <Pagination current={this.pageNum || 1} total={this.totalCount || 0} pageSize={this.pageSize || 50}
                            onChange={this.handleChangeNotificationPage.bind(this)}/>
            </div>
        )
    }

    componentDidMount(){
        this.getNotificationsData(1);
    }

    componentWillReceiveProps(nextProps){
        const nextRoutes = nextProps.routes;
        const routes = this.props.routes;
        if(nextRoutes && routes){
            const state = routes[2] && routes[2].path;
            const nextState = nextRoutes[2] && nextRoutes[2].path;
            if(state != nextState){
                this.getNotificationsData(1,nextProps);
            }
        }
    }

    handleChangeNotificationPage(page,pageSize){
        console.log('page',page,pageSize);
    }

    parseNotificationList(){
        let notificationList = null;
        const {notifications,unreadNotifications,readNotifications,routes} = this.props;
        if(routes){
            const state = routes[2] && routes[2].path;
            let notificationObj = null;
            switch (state){
                case 'all':
                    notificationObj = notifications;
                    break;
                case 'unread':
                    notificationObj = unreadNotifications;
                    break;
                case 'read':
                    notificationObj = readNotifications;
                    break;
            }
            const {pageNum,totalCount,list} = notificationObj || {};
            this.pageNum = pageNum || 1;
            this.totalCount = totalCount || 0;
            notificationList = list || [];
        }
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

    handleSetNotificationState(){
        const {setError} = this.props;
        const {notificationItem} = this.state;
        const {id,state} = notificationItem || {};
        if(!notificationItem || !id || state === 2){
            return;
        }
        const options = {
            notificationId: id,
            state: 2
        };
        notificationApi.setNotificationState(options).then(({response,body}) => {

        }).then(() => {
            this.getNotificationsData(1);
        }).catch(err => {
            setError && setError(err);
        });
    }

    getNotificationsData(pageNum,props){
        const {routes} = props || this.props;
        const {listNotificationsRequest} = this.props;
        if(!routes){
            return;
        }
        const state = routes[2] && routes[2].path;
        let notificationState = 0;
        switch (state){
            case 'all':
                notificationState = 0;
                break;
            case 'unread':
                notificationState = 1;
                break;
            case 'read':
                notificationState = 2;
                break;
        }
        const options = {
            category: '',
            state: notificationState || 0,
            pageNum: pageNum || 1,
            pageSize: this.pageSize || 50,
        };
        listNotificationsRequest && listNotificationsRequest(options);
    }
}

export default reduxUtility.connectComponent({
    component: NotificationListPage,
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