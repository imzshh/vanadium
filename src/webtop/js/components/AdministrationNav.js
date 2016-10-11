import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Link} from "react-router";
import {Menu} from "antd";

class AdministrationNav extends Component {
    render() {
        const {lang,routes} = this.props;
        let selectedKey = "organizationManagement";
        if(routes[1]){
            selectedKey = routes[1].path;
        }
        return (
            <div className="v-left-nav">
                <Menu selectedKeys={[selectedKey]}>
                    <Menu.ItemGroup key="organizationManagement" title={lang.organizationManagement}>
                        <Menu.Item key="users"><Link to="/admin/users">{lang.userManagement}</Link></Menu.Item>
                        <Menu.Item key="departments"><Link to="/admin/departments">{lang.departmentManagement}</Link></Menu.Item>
                    </Menu.ItemGroup>
                    <Menu.ItemGroup key="systemManagement" title={lang.systemManagement}>
                        <Menu.Item key="importingFeeds"><Link to="/admin/importingFeeds">{lang.importingFeedManagement}</Link></Menu.Item>
                        <Menu.Item key="batchPartPermissions"><Link to="/admin/batchPartPermissions">{lang.batchPermissionsManagement}</Link></Menu.Item>
                        <Menu.Item key="monitoringLevels"><Link to="/admin/monitoringLevels">{lang.menuItemMonitoringLevelManagement}</Link></Menu.Item>
                        <Menu.Item key="shiftSettings"><Link to="/admin/shiftSettings">{lang.shiftManagement}</Link></Menu.Item>
                        <Menu.Item key="statisticalSettings"><Link to="/admin/statisticalSettings">{lang.menuItemStatisticalSettings}</Link></Menu.Item>
                        <Menu.Item key="onlineUsers"><Link to="/admin/onlineUsers">{lang.onlineUsersManagement}</Link></Menu.Item>
                        <Menu.Item key="systemSettings"><Link to="/admin/systemSettings">{lang.systemSettings}</Link></Menu.Item>
                    </Menu.ItemGroup>
                </Menu>
            </div>
        )
    }
}

export default reduxUtility.connectComponent({
    component: AdministrationNav,
    stateProps: [
        'appState',
        'lang',
    ],
    actionProps: [
    ]
});