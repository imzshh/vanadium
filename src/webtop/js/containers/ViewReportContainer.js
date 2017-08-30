/**
 * Created by benyue.liu on 2017/7/17.
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import * as reduxUtility from '../utilities/reduxUtility';
import {message} from 'antd';

class ViewReportContainer extends Component {
    render() {
        const {
            appState,
            lang
        } = this.props;

        if (!appState.appLoaded || !appState.userSettings) {
            return <div>{lang.loading}</div>;
        }

        return (
            <div className="v-report-container">
                {this.props.children}
            </div>
        )
    }

    componentWillMount() {
        const {appState, children, loadAppInitialBootData} = this.props;

        // 如果应用状态没有加载，则加载状态。包括当前用户信息、系统配置等。
        if (!appState.appLoaded) {
            loadAppInitialBootData();
            return;
        }

        const {router} = this.context;

        if (!children) {
            router.push('/dashboard');
            return;
        }
    }

    componentDidMount(){

    }

    componentWillReceiveProps(newProps) {
        const {appState, error} = newProps;
        if (!appState.appLoaded) {
            return;
        }

        const {router} = this.context;
        const {currentUser,signinUrl} = appState;
        if (!currentUser) {
            if(signinUrl){
                let url = signinUrl.replace("${returnUrl}",window.location.href);
                window.location.href = url;
                return;
            }
            router.push('/signin');
            return;
        }

        if (error) {
            message.error(error.message);
        }
    }
}

ViewReportContainer.contextTypes = {
    router: PropTypes.object.isRequired
};

export default reduxUtility.connectComponent({
    component: ViewReportContainer,
    stateProps: [
        'appState',
        'error',
        'lang'
    ],
    actionProps: [
        'changeAppState',
        'clearError',
        'loadAppInitialBootData'
    ]
});
