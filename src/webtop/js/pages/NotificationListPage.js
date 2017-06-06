/**
 * Created by benyue.liu on 2017/4/11.
 */
import React, {Component,PropTypes} from 'react';
// import PropTypes from 'prop-types';
import * as reduxUtility from '../utilities/reduxUtility';
import DateTime from '../utilities/DateTime';
import {Button,Menu,Icon,Pagination,message} from 'antd';

class NotificationListPage extends Component {

    constructor(props){
        super(props);
        this.state = {

        };
        this.pageNum = 1;
        this.totalCount = 0;
        this.pageSize = 50;
    }

    render(){
        const {lang} = this.props;
        const notificationItems = this.parseNotificationList();
        return (
            <div>
                <ul className="v-right-content">
                    <div className="v-notification-list">
                        {notificationItems}
                    </div>
                    <div className="v-notification-pagination">
                        <Pagination current={this.pageNum || 1} total={this.totalCount || 0} pageSize={this.pageSize || 50}
                                    onChange={this.handleChangeNotificationPage.bind(this)}/>
                    </div>
                </ul>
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

    handleChangeNotificationPage(page){
        page && this.getNotificationsData(page);
    }

    parseNotificationList(){
        let notificationList = null;
        const {notifications,unreadNotifications,routes} = this.props;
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
            notificationItems.push(<li key={item.id} className="v-notification-item" onClick={() => this.handleViewNotificationDetailsClick(item)}>
                {
                    item.state === 1 ? <div className="v-notification-unread-tag"/> : ''
                }
                <div className="v-item-time">{createdAt}</div>
                <div className="v-item-content">
                    <span>{title}</span><br/>
                    <span>{description}</span>
                </div>
            </li>);
        });
        return notificationItems;
    }

    handleViewNotificationDetailsClick(item){
        if(item){
            this.context.router.push(`/notifications/${item.id}`);
        }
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

NotificationListPage.contextTypes = {
    router: PropTypes.object.isRequired
};

export default reduxUtility.connectComponent({
    component: NotificationListPage,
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