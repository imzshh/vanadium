/**
 * Created by benyue.liu on 2017/4/4.
 */
import React, { Component } from 'react';
import PropTypes from 'prop-types';
import * as reduxUtility from '../utilities/reduxUtility';
import { Menu, Icon } from 'antd';

class NotificationPage extends Component {
    render() {
        const { lang, routes } = this.props;
        let state = '';
        if (routes && routes[2]) {
            state = routes[2].path;
        }
        return (
            <div className="v-normal-container">
                <div className="v-admin-nav-container">
                    <Menu selectedKeys={[state]} onClick={this.handleSelectNotificationState.bind(this)}>
                        <Menu.Item key="all">
                            <Icon type="notification" />
                            {lang.allNotifications}
                        </Menu.Item>
                        <Menu.Item key="unread">
                            <Icon type="mail" />
                            {lang.unreadNotifications}
                        </Menu.Item>
                    </Menu>
                </div>
                <div className="v-admin-children-page">{this.props.children}</div>
            </div>
        );
    }

    componentWillMount() {
        const { routes } = this.props;
        if (routes && routes.length < 3) {
            this.context.router.push(`/notifications/unread`);
        }
    }

    handleSelectNotificationState(item) {
        this.context.router.push(`/notifications/${item.key}`);
    }
}

NotificationPage.contextTypes = {
    router: PropTypes.object.isRequired,
};

export default reduxUtility.connectComponent({
    component: NotificationPage,
    stateProps: ['lang', 'appState'],
    actionProps: [],
});
