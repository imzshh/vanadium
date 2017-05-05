import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Link} from 'react-router';
import {Col, Row,LocaleProvider,message} from 'antd';

import AdministrationNav from '../components/AdministrationNav';
import TopNav from '../components/TopNav';

class AdministrationContainer extends Component {
    render() {
        const {
            appState,
            lang,
            routes,
            antdLang
        } = this.props;

        if (!appState.appLoaded) {
            return <div>{lang.loading}</div>;
        }

        return (
            <LocaleProvider locale={antdLang == 'zh-cn' ? undefined : antdLang}>
                <div className="v-app-wrap">
                    <TopNav noNav={true}/>
                    <div className="v-main-container">
                        <div className="v-setting-content-position">
                            <div className="v-left-nav-container">
                                <AdministrationNav routes={routes}/>
                            </div>
                            <div className="v-right-center">
                                {this.props.children}
                            </div>
                        </div>
                    </div>
                </div>
            </LocaleProvider>
        )
    }

    componentWillMount() {
        const {appState, children, loadAppInitialBootData} = this.props;

        // 如果应用状态没有加载，则加载状态。包括当前用户信息、系统配置等。
        if (!appState.appLoaded) {
            loadAppInitialBootData();
        }

        const {router} = this.context;
        if (!children) {
            router.push('/admin/users');
        }
    }

    componentWillReceiveProps(newProps) {
        const {appState, children, error} = newProps;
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
        'lang',
        'antdLang'
    ],
    actionProps: [
        'changeAppState',
        'clearError',
        'loadAppInitialBootData',
    ]
});
