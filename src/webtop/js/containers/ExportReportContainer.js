import React, {Component} from 'react';
import PropTypes from 'prop-types';
import * as reduxUtility from '../utilities/reduxUtility';
import {message} from 'antd';

class ExportReportContainer extends Component {
    render() {
        const {
            appState,
            parts,
            lang
        } = this.props;

        if (!appState.appLoaded || !appState.userSettings) {
            return <div>{lang.loading}</div>;
        }

        if(!parts || !parts.count()){
            return null;
        }

        return (
            <div>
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
        const { listPartsRequest } = this.props;
        listPartsRequest && listPartsRequest((err,data) => {
            if(err){
                window.dataLoadOverFlag = true;
                return;
            }
            if(!data || !data.parts || !data.parts.length){
                window.dataLoadOverFlag = true;
            }
        });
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

ExportReportContainer.contextTypes = {
    router: PropTypes.object.isRequired
};

export default reduxUtility.connectComponent({
    component: ExportReportContainer,
    stateProps: [
        'appState',
        'error',
        "parts",
        'lang'
    ],
    actionProps: [
        'changeAppState',
        'clearError',
        "listPartsRequest",
        'loadAppInitialBootData'
    ]
});
