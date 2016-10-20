/**
 * Created by Administrator on 2016/6/14.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import {Link,message} from 'react-router';

import TopNav from '../components/TopNav';

class LaunchpadPage extends Component {

    render(){
        const {groups,lang} = this.props;
        let newList = [],code = {};
        this.getShopList(groups,newList,code);
        return (
        <div className="v-app-wrap">
            <TopNav/>
            <div className="v-main-container"  style={{paddingTop: '100px'}}>
                {newList && newList.length ?
                    <ul className='v-launch-list'>
                        {newList}
                    </ul> :
                    <div className="v-no-data-prompt">{lang.noData}</div>
                }
                <div className="v-main-wrap">
                    {this.props.children}
                </div>
            </div>
        </div>
        )
    }

    componentDidMount() {
        const {appState, groups} = this.props;
        // 如果应用状态没有加载，则加载状态。包括当前用户信息、系统配置等。
        if (!appState.appLoaded) {
            this.props.loadAppInitialState();
        }

        if (!groups.count()) {
            this.props.listGroupsRequest();
        }
    }

    componentWillReceiveProps(newProps) {
        const {appState, error,groups} = newProps;

        if(groups.count()){
            let newList = [];
            let code = {};
            this.getShopList(groups,newList,code);
            if(newList && newList.length == 1){
                this.context.router.push(newList[0].props.children.props.to);
            }
        }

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

    surePartPermissions(groups){
        let isExistPermissions = false;
        groups.map(group => {
            const type = group.get('type'),subGroups = group.get('subGroups');
            if (type == 'part' && !isExistPermissions) {
                isExistPermissions = true;
                const permissions = group.get('permissions');
                if(!permissions || !permissions.count()){
                    isExistPermissions = false;
                }
            }
            if(subGroups){
                this.surePartPermissions(subGroups);
            }
        });
        return isExistPermissions;
    }

    getShopList(groups,newList,code){
        if (!groups || !groups.count()) {
            return null;
        }
        const {appState} = this.props;
        groups.map(group => {
            const type = group.get('type'),subGroups = group.get('subGroups');
            if(type == 'company'){
                code.company = group.get('code');
            }
            if(type == 'plant'){
                code.plant = group.get('code');
            }
            if (type == 'shop') {
                let shopCode = code.company + '-' + code.plant + '-' + group.get('code');
                let url = `/shops/${group.get('id')}/parts`;
                code.url = url;
                let liOption = <li key={group.get('id')}>
                    <Link to={url}>
                        <span className='v-launch-span'>{shopCode}</span>
                    </Link>
                </li>;
                if(appState.appLoaded && appState.currentUser){
                    if(appState.currentUser.name){
                        if(appState.currentUser.name == 'Administrator' || appState.currentUser.name == 'admin'){
                            newList.push(liOption);
                        }else{
                            const isExistPermissions = webtop.getPartPermissions(subGroups);
                            if(isExistPermissions){
                                newList.push(liOption);
                            }
                        }
                    }
                }
            }
            if(subGroups){
                this.getShopList(subGroups,newList,code);
            }
        });
    }
}

LaunchpadPage.contextTypes = {
    router: PropTypes.object.isRequired
};

export default reduxUtility.connectComponent({
    component: LaunchpadPage,
    stateProps: [
        'lang',
        'groups',
        'error',
        'appState',
    ],
    actionProps: [
        'setError',
        'listGroupsRequest',
        'loadAppInitialState',
        'listUserSettingRequest'
    ]
})