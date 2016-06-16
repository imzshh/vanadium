import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Link} from 'react-router';
import {Col, Row, message} from 'antd';

import PartCatalogNav from '../components/PartCatalogNav';
import TopNav from '../components/TopNav';
import MiddleNav from '../components/MiddleNav';

class WebtopApp extends Component {

    constructor(props){
        super(props);
        this.state = {
            shopId: ''
        }
    }

    render() {
        const {
            appState,
            lang,
        } = this.props;

        const {shopId} = this.state;

        if (!appState.appLoaded) {
            return <div>{lang.loading}</div>;
        }

        let partHtml = '';
        if(shopId !== undefined){
            partHtml = <MiddleNav shopId={shopId}/>;
        }

        return (
            <div className="v-app-wrap">
                <TopNav shopId={shopId}/>
                {partHtml}
                <div className="v-main-container">
                    <div className="v-left-nav-container">
                        <PartCatalogNav onSelectedNodeChange={this.__handlePartCatalogSelectedNodeChange.bind(this)} />
                    </div>
                    <div className="v-main-wrap">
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
            return;
        }

        const {router} = this.context;

        if (!children) {
            router.push('/dashboard');
            return;
        }
    }

    componentDidMount(){
        let {shopId} = this.props.params;
        this.setState({
            shopId: shopId
        });
    }

    componentWillReceiveProps(newProps) {
        const {appState, error, userSettings} = newProps;
        if (!appState.appLoaded) {
            return;
        }

        const {router} = this.context;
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

    __handlePartCatalogSelectedNodeChange({selectedNode}) {
        // 取消选择时，暂时不作处理
        if (!selectedNode) {
            return;
        }

        // 将当前选中的节点和appState中之前选中的节点对比，如果发生变化，则更新appState
        const {partCatalogCurrentNode} = this.props.appState;
        if (!partCatalogCurrentNode || partCatalogCurrentNode.type != selectedNode.type || partCatalogCurrentNode.id != selectedNode.id) {
            this.props.changeAppState({
                partCatalogCurrentNode: selectedNode
            });
        }
    }
}

WebtopApp.contextTypes = {
    router: PropTypes.object.isRequired
};

export default reduxUtility.connectComponent({
    component: WebtopApp,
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
