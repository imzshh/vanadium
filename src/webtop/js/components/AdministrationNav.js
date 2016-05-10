import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Link} from "react-router";
import {Menu} from "antd";

class AdministrationNav extends Component {
    render() {
        const {lang} = this.props;
        return (
            <div className="v-left-nav">
                <Menu>
                    <Menu.ItemGroup key="organizationManagement" title={lang.organizationManagement}>
                        <Menu.Item key="userManagement"><Link to="/admin/users">{lang.userManagement}</Link></Menu.Item>
                        <Menu.Item key="departmentManagement"><Link to="/admin/departments">{lang.departmentManagement}</Link></Menu.Item>
                    </Menu.ItemGroup>
                    <Menu.ItemGroup key="systemManagement" title={lang.systemManagement}>
                        <Menu.Item key="importingFeeds"><Link to="/admin/importingFeeds">{lang.importingFeedManagement}</Link></Menu.Item>
                        <Menu.Item key="systemSettings"><Link to="/admin/systemSettings">{lang.systemSettings}</Link></Menu.Item>
                    </Menu.ItemGroup>
                </Menu>
            </div>
        )
    }
}

AdministrationNav.contextTypes = {
    history: PropTypes.object.isRequired
};

export default reduxUtility.connectComponent({
    component: AdministrationNav,
    stateProps: [
        'appState',
        'lang',
    ],
    actionProps: [
    ]
});