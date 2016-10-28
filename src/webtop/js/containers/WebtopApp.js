import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtopUtility from '../utilities/webtopUtility';
import {Link} from 'react-router';
import {Col, Row, message} from 'antd';

import TopNav from '../components/TopNav';

class WebtopApp extends Component {

    render() {
        const {appState,lang,routes,groups} = this.props;
        const {shopId} = this.props.params;

        if (!appState.appLoaded || !groups.count()) {
            return <div>{lang.loading}</div>;
        }
        let current = '';
        if(routes[1] || shopId){
            current = routes[1] ? routes[1].path : shopId;
        }
        return (
            <div className="v-app-wrap">
                <TopNav shopId={shopId} current={current} routes={routes} context={this.context}/>
                {this.props.children}
            </div>
        )
    }

    componentWillMount() {
        const {appState,children,routes,groups,lang} = this.props;
        const {router} = this.context;

        if(!routes[1]){
            const {shopId} = this.props.params;
            const firstNav = webtopUtility.getFirstNav({appState,groups,shopId,lang});
            if(firstNav && firstNav.length){
                router.push(firstNav[0].url);
            }
        }
        // 如果应用状态没有加载，则加载状态。包括当前用户信息、系统配置等。
        if (!appState.appLoaded) {
            this.props.loadAppInitialState();
            return;
        }

        if (!children) {
            router.push('/dashboard');
            return;
        }
    }

    componentDidMount(){
        const {groups,userSettings} = this.props;
        if(!groups.count()){
            this.props.listGroupsRequest();
        }
        if (!userSettings) {
            this.props.listUserSettingRequest();
        }
    }

    componentWillReceiveProps(newProps) {
        const {appState,error} = newProps;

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
