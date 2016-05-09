import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Link} from 'react-router';
import {Col, Row, message} from 'antd';

import PartCatalogNav from '../components/PartCatalogNav';

class ExportReportContainer extends Component {
    render() {
        const {
            appState,
            lang,
        } = this.props;

        if (!appState.appLoaded) {
            return <div>{lang.loading}</div>;
        }

        return (
            <div>
                <Row>
                    <Col span="24">   {
                        this.props.children
                    }</Col>
                </Row>
            </div>
        )
    }

    componentWillMount() {
        const {appState, children, groups} = this.props;

        // 如果应用状态没有加载，则加载状态。包括当前用户信息、系统配置等。
        if (!appState.appLoaded) {
            this.props.loadAppInitialState();
            return;
        }

        const {history} = this.context;

        if (!children) {
            history.pushState(null, '/dashboard');
            return;
        }
    }

    componentWillReceiveProps(newProps) {
        const {appState, error, userSettings} = newProps;
        if (!appState.appLoaded) {
            return;
        }

        const {history} = this.context;
        const {currentUser} = appState;
        if (!currentUser) {
            history.pushState(null, '/signin');
            return;
        }

        if (error) {
            message.error(error.message);
        }

        if (!userSettings || !userSettings.count()) {
            this.props.listUserSettingRequest();
        }
    }
}

ExportReportContainer.contextTypes = {
    history: PropTypes.object.isRequired
};

export default reduxUtility.connectComponent({
    component: ExportReportContainer,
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
