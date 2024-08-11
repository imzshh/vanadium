/**
 * Created by idas on 2016/8/5.
 */
import React, { Component } from 'react';
import * as apiUtility from '../utilities/apiUtility';
import * as reduxUtility from '../utilities/reduxUtility';
import { Menu, Badge, Modal, Tooltip } from 'antd';

class NavMenu extends Component {
    render() {
        let { data, current, pendingIssuesCount, lang, showBorder = true } = this.props;
        let menus = [];
        if (data && data.length) {
            data.forEach((item) => {
                let title = item.name;
                if (item.id == 'issues') {
                    title = (
                        <div>
                            {item.name}
                            <Badge count={pendingIssuesCount} overflowCount={10} style={{ marginTop: '-3px' }} />
                        </div>
                    );
                }
                if (!item.url) {
                    title = (
                        <Tooltip placement="topLeft" title={lang.enterpriseEditionFeatures}>
                            <span className="v-no-company-show">{title}</span>
                        </Tooltip>
                    );
                }
                menus.push(<Menu.Item key={item.id}>{title}</Menu.Item>);
            });
        }
        return (
            <div className="v-nav-horizontal-center">
                <Menu selectedKeys={[current]} mode="horizontal" className={showBorder ? '' : 'v-navMenu-li-border'} onClick={this.handleMenuClick.bind(this)}>
                    {menus}
                </Menu>
            </div>
        );
    }

    componentDidMount() {
        this.pushPageUrl();
    }

    pushPageUrl() {
        const { data, routes, context, routeLevel } = this.props;
        if (data && data.length) {
            if (routes && (routes.length == 1 || routes.length == 2)) {
                let path = data[0].url,
                    defaultPath = data[0].url;
                data.forEach((item) => {
                    defaultPath = defaultPath || item.url;
                    if (routeLevel || routeLevel === 0) {
                        if (routes && routes[routeLevel] && routes[routeLevel].path.indexOf(item.id) != -1) {
                            path = item.url;
                        }
                    }
                });
                let openUrl = path || defaultPath;
                if (routes[1] && routes[1].path === 'notifications') {
                    openUrl = '/notifications';
                }
                const search = apiUtility.getSearch();
                openUrl && context && context.router.push(openUrl + search);
            }
        }
    }

    handleMenuClick(e) {
        const { data, context, current } = this.props;
        if (data) {
            let url = data[0].url;
            data.forEach((item) => {
                if (e.key == item.id) {
                    url = item.url;
                }
            });
            const search = apiUtility.getSearch();
            url && context && context.router.push(url + search);
        }
    }
}

export default reduxUtility.connectComponent({
    component: NavMenu,
    stateProps: ['lang', 'pendingIssuesCount'],
    actionProps: [],
});
