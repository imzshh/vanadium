/**
 * Created by benyue.liu on 2017/4/4.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtopUtility from '../utilities/webtopUtility';
import {Button,Menu,Icon,message} from 'antd';
const SubMenu = Menu.SubMenu;

class NotificationPage extends Component {

    render(){
        const {lang} = this.props;
        return (
            <div className="v-app-wrap">
                <div className="v-main-container">
                    <div className="v-notification-left-nav">
                        <Menu>
                            <Menu.Item key='read'>
                                <Icon type="inbox" />{lang.read}
                            </Menu.Item>
                            <Menu.Item key='unread'>
                                <Icon type="mail" />{lang.unread}
                            </Menu.Item>
                        </Menu>
                    </div>
                    <div className="v-right-content">

                    </div>
                </div>
            </div>
        )
    }
}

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