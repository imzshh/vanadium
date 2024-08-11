import React, { Component } from 'react';
import { Link } from 'react-router';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import { Menu, Icon, Badge } from 'antd';
const SubMenu = Menu.SubMenu;
import LanguageSwitchBox from '../components/LanguageSwitchBox';
import NavMenu from '../components/NavMenu';
import InvitationModal from '../components/InvitationModal';

class TopNav extends Component {
    constructor(props) {
        super(props);
        this.state = {
            InvitationModalVisible: false,
        };
    }

    render() {
        const { lang, current, context, appState, parts, routes, noNav, unreadNotifications } = this.props;
        const { InvitationModalVisible } = this.state;
        let userSettingHtml = '';
        let notificationCount = 0;
        if (unreadNotifications) {
            const { totalCount } = unreadNotifications || {};
            notificationCount = totalCount || 0;
        }
        const menuStyle = {
            backgroundColor: '#ffffff',
        };
        const organizationManagementNav = webtop.getOrganizationManagementNav({ appState, lang });
        const systemManagementNav = webtop.getSystemManagementNav({ appState, lang });
        const orgNavLen = organizationManagementNav ? organizationManagementNav.length : 0;
        const sysNav = systemManagementNav ? systemManagementNav.length : 0;
        const { currentUser } = appState;
        if (currentUser) {
            userSettingHtml = (
                <Menu mode="horizontal" style={menuStyle} className="v-navMenu-li-border">
                    <SubMenu title={appState.currentUser.name}>
                        <Menu.Item key="personalSettings">
                            <Link to="/personalSettings">{lang.personalSettings}</Link>
                        </Menu.Item>
                        {orgNavLen + sysNav > 0 ? (
                            <Menu.Item key="admin">
                                <Link to="/admin">{lang.managements}</Link>
                            </Menu.Item>
                        ) : (
                            []
                        )}
                        <Menu.Item key="signout">
                            <Link to="/signout">{lang.signout}</Link>
                        </Menu.Item>
                    </SubMenu>
                </Menu>
            );
        } else {
            return null;
        }
        const data = webtop.getFirstNav({ appState, parts, lang });
        let selectKey = current;
        if (data && data.length) {
            selectKey = current || data[0].id;
            data.forEach((item) => {
                if (current && current.indexOf(item.id) != -1) {
                    selectKey = item.id;
                    if (item.id == 'projects') {
                        selectKey = 'parts';
                    }
                }
            });
        }
        return (
            <div className="v-primary-nav">
                <Link className="v-logo" to="/parts">
                    <span>iDAS</span>
                </Link>
                {noNav ? (
                    ''
                ) : (
                    <div className="v-menu">
                        <NavMenu data={data} current={selectKey} routes={routes} routeLevel={1} context={context} />
                    </div>
                )}
                <div className="v-pull-right">
                    <InvitationModal visible={InvitationModalVisible} onHide={this.handleInvitationModal.bind(this)} />
                    <LanguageSwitchBox type="menu" />
                    {!appState.isEnterpriseVersion && (
                        <a className="v-invitation-link" href="javascript:;" onClick={this.handleInviteLabelClick.bind(this)}>
                            <span style={{ position: 'relative' }}>{lang.invitation}</span>
                        </a>
                    )}
                    <a href="javascript:;" className="v-notification-icon" onClick={this.handleOpenNotificationClick.bind(this)}>
                        {notificationCount ? (
                            <Badge count={notificationCount}>
                                <Icon type="notification" />
                            </Badge>
                        ) : (
                            <Icon type="notification" />
                        )}
                    </a>
                    <div className="v-account-nav-list">{userSettingHtml}</div>
                </div>
            </div>
        );
    }

    componentDidMount() {
        const { listNotificationsRequest } = this.props;
        const options = {
            category: '',
            state: 1,
            pageNum: 1,
            pageSize: 50,
        };
        listNotificationsRequest && listNotificationsRequest(options);
    }

    handleInviteLabelClick() {
        this.setState({
            InvitationModalVisible: true,
        });
    }

    handleInvitationModal() {
        this.setState({
            InvitationModalVisible: false,
        });
    }

    handleOpenNotificationClick() {
        const { context } = this.props;
        context && context.router && context.router.push('/notifications/unread');
    }
}

export default reduxUtility.connectComponent({
    component: TopNav,
    stateProps: ['appState', 'parts', 'lang', 'unreadNotifications'],
    actionProps: ['listNotificationsRequest'],
});
