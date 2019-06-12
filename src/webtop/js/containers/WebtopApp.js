import React, {Component} from 'react';
import PropTypes from 'prop-types';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtopUtility from '../utilities/webtopUtility';
import {LocaleProvider,message} from 'antd';

import TopNav from '../components/TopNav';

class WebtopApp extends Component {

    render() {
        const {appState,lang,routes,antdLang} = this.props;

        if (!appState.appLoaded) {
            return <div>{lang.loading}</div>;
        }
        let current = '';
        if(routes[1]){
            current = routes[1] && routes[1].path;
        }
        return (
            <LocaleProvider locale={antdLang == 'zh-cn' ? undefined : antdLang}>
                <div className="v-app-wrap v-position-relative">
                    <TopNav current={current} routes={routes} context={this.context}/>
                    <div className="v-primary-nav-page">
                        {this.props.children}
                    </div>
                </div>
            </LocaleProvider>
        )
    }

    componentWillMount() {
        const {appState,children,routes,lang,parts} = this.props;
        const {router} = this.context;

        // 如果当前路由为顶级路由，则自动跳转到一级导航的第一个项
        if(!routes[1]){
            const firstNav = webtopUtility.getFirstNav({appState,parts,lang});
            if(firstNav && firstNav.length){
                router.push(firstNav[0].url);
            }
        }
        // 如果应用状态没有加载，则加载状态。包括当前用户信息、系统配置等。
        if (!appState.appLoaded) {
            this.props.loadAppInitialBootData();
            return;
        }

        if (!children) {
            router.push('/dashboard');
            return;
        }
    }

    componentDidMount(){
        const {parts,listPartsRequest} = this.props;
        if(!parts || !parts.count()){
            listPartsRequest();
        }
    }

    componentWillReceiveProps(newProps) {
        const {appState,error} = newProps;

        if (!appState.appLoaded) {
            return;
        }

        document.title = appState.applicationSettings && appState.applicationSettings.applicationName || "";

        const {router} = this.context;
        if (!appState.systemInitialized) {
            router.push('/system/initialize');
            return;
        }

        const { currentUser, signinUrl } = appState;
        if (!currentUser) {
            if(signinUrl){
                let url = signinUrl.replace("${returnUrl}",window.location.href);
                window.location.href = url;
                return;
            }
            router.push('/signin');
            return;
        }

        if (error && error !== this._lastError) {
            message.error(error.message, 5);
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
        'partGroups',
        'parts',
        'lang',
        'antdLang'
    ],
    actionProps: [
        'changeAppState',
        'clearError',
        'listPartsRequest',
        'loadAppInitialBootData'
    ]
});
