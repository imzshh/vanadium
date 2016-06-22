import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Link} from 'react-router';
import {Col, Row, message} from 'antd';

import AdministrationNav from '../components/AdministrationNav';
import TopNav from '../components/TopNav';

class AdministrationContainer extends Component {
    render() {
        const {
            appState,
            lang,
        } = this.props;

        if (!appState.appLoaded) {
            return <div>{lang.loading}</div>;
        }

        return (
            <div className="v-app-wrap">
                <TopNav />
                <div className='v-mgr-title'>{lang.menuItemSystemConfiguration}</div>
                <div className="v-main-container">
                    <div className="v-left-nav-container">
                        <AdministrationNav />
                    </div>
                    <div className="v-right-center">
                        {this.props.children}
                    </div>
                </div>
            </div>
        )
    }

    componentWillMount() {
        const {appState, children, groups} = this.props;

        // 如果应用状态没有加载，则加载状态。包括当前用户信息、系统配置等。
        if (!appState.appLoaded) {
            this.props.loadAppInitialState();
        }

        const {router} = this.context;
        if (!children) {
            router.push('/admin/users');
        }
    }

    componentWillReceiveProps(newProps) {
        const {appState, children, error, userSettings} = newProps;
        if (!appState.appLoaded) {
            return;
        }

        const {router} = this.context;
        if (!children) {
            router.push('/admin/users');
        }

        const {currentUser} = appState;
        if (!currentUser) {
            router.push('/signin');
            return;
        }

        if (error && error !== this._lastError) {
            message.error(error.message);
            this._lastError = error;
        }

        if (!userSettings || !userSettings.count()) {
            this.props.listUserSettingRequest();
        }
    }
}

AdministrationContainer.contextTypes = {
    router: PropTypes.object.isRequired
};

export default reduxUtility.connectComponent({
    component: AdministrationContainer,
    stateProps: [
        'appState',
        'error',
        'groups',
        'lang',
        'userSettings',
    ],
    actionProps: [
        'changeAppState',
        'clearError',
        'listGroupsRequest',
        'loadAppInitialState',
        'listUserSettingRequest',
    ]
});
