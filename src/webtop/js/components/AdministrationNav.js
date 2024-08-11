import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtopUtility from '../utilities/webtopUtility';
import { Link } from 'react-router';
import { Menu } from 'antd';

class AdministrationNav extends Component {
    render() {
        const { routes } = this.props;
        let selectedKey = 'organizationManagement';
        if (routes[1]) {
            selectedKey = routes[1].path;
        }

        return <Menu selectedKeys={[selectedKey]}>{this.loopMenu()}</Menu>;
    }

    loopMenu() {
        const { lang, appState } = this.props;
        const organizationManagementNav = webtopUtility.getOrganizationManagementNav({ appState, lang });
        const systemManagementNav = webtopUtility.getSystemManagementNav({ appState, lang });
        let menuHtml = [];
        if (organizationManagementNav && organizationManagementNav.length) {
            let orgItemGroupHtml = [];
            organizationManagementNav.forEach((item) => {
                orgItemGroupHtml.push(
                    <Menu.Item key={item.id}>
                        <Link to={item.url}>{item.name}</Link>
                    </Menu.Item>,
                );
            });
            if (orgItemGroupHtml.length) {
                menuHtml.push(
                    <Menu.ItemGroup key="organizationManagement" title={lang.organizationManagement}>
                        {orgItemGroupHtml}
                    </Menu.ItemGroup>,
                );
            }
        }
        if (systemManagementNav && systemManagementNav.length) {
            let sysItemGroupHtml = [];
            systemManagementNav.forEach((item) => {
                sysItemGroupHtml.push(
                    <Menu.Item key={item.id}>
                        <Link to={item.url}>{item.name}</Link>
                    </Menu.Item>,
                );
            });
            if (sysItemGroupHtml.length) {
                menuHtml.push(
                    <Menu.ItemGroup key="systemManagement" title={lang.systemManagement}>
                        {sysItemGroupHtml}
                    </Menu.ItemGroup>,
                );
            }
        }
        return menuHtml;
    }
}

export default reduxUtility.connectComponent({
    component: AdministrationNav,
    stateProps: ['appState', 'lang'],
    actionProps: [],
});
