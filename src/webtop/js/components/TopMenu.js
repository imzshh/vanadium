/**
 * Created by Administrator on 2016/6/16.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import { Link } from 'react-router';
import { Menu } from 'antd';

class TopMenu extends Component {
    render() {
        let { data } = this.props;
        let current = this.menuCurrent();
        let menus = [];
        if (data) {
            data.forEach((item) => {
                let menuHtml = (
                    <Menu.Item key={item.id}>
                        <Link to={item.url}>{item.name}</Link>
                    </Menu.Item>
                );
                menus.push(menuHtml);
            });
        }
        return (
            <div className="v-nav-horizontal-center">
                <Menu selectedKeys={[current]} mode="horizontal" className="v-navMenu-li-border">
                    {menus}
                </Menu>
            </div>
        );
    }

    menuCurrent() {
        const { current, data } = this.props;
        let path = data[0].id;
        if (data) {
            data.forEach((item) => {
                if (current && current.indexOf(item.id) !== -1) {
                    path = item.id;
                }
            });
        }
        return path;
    }
}

export default reduxUtility.connectComponent({
    component: TopMenu,
    stateProps: ['lang'],
    actionProps: [],
});
