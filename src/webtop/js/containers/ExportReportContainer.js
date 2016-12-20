import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Link} from 'react-router';
import {Col, Row, message} from 'antd';

import PartCatalogNav from '../components/PartCatalogNav';

class ExportReportContainer extends Component {
    render() {
        const {
            appState,
            lang
        } = this.props;

        if (!appState.appLoaded || !appState.userSettings) {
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
            this.props.loadAppInitialBootData();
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
        const {currentUser} = appState;
        if (!currentUser) {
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
        'groups',
        'lang'
    ],
    actionProps: [
        'changeAppState',
        'clearError',
        'listGroupsRequest',
        'loadAppInitialBootData'
    ]
});
