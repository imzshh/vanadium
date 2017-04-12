/**
 * Created by benyue.liu on 2017/4/4.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Button,Menu,Icon,message} from 'antd';
const SubMenu = Menu.SubMenu;

class NotificationPage extends Component {

    render(){
        const {lang,routes} = this.props;
        let state = '';
        if(routes && routes[2]){
            state = routes[2].path;
        }
        return (
            <div className="v-app-wrap">
                <div className="v-main-container">
                    <div className="v-notification-left-nav">
                        <Menu selectedKeys={[state]} onClick={this.handleSelectNotificationState.bind(this)}>
                            <Menu.Item key='all'>
                                <Icon type="notification" />{lang.allNotifications}
                            </Menu.Item>
                            <Menu.Item key='unread'>
                                <div className="v-notification-unread-tag"/>{lang.unreadNotifications}
                            </Menu.Item>
                        </Menu>
                    </div>
                    {this.props.children}
                </div>
            </div>
        )
    }

    componentWillMount(){
        const {routes} = this.props;
        if(routes && routes.length < 3){
            this.context.router.push(`/notifications/unread`);
        }
    }

    handleSelectNotificationState(item){
        this.context.router.push(`/notifications/${item.key}`);
    }
}

NotificationPage.contextTypes = {
    router: PropTypes.object.isRequired
};

export default reduxUtility.connectComponent({
    component: NotificationPage,
    stateProps: [
        'lang',
        'appState'
    ],
    actionProps: [
        'setError'
    ]
});