/**
 * Created by Administrator on 2016/6/14.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Link} from 'react-router';

import TopNav from '../components/TopNav';

class LaunchpadPage extends Component {

    render(){
        const {groups} = this.props;
        let newList = [],code = {};
        this.getShopList(groups,newList,code);
        if(newList && newList.length == 1){
            this.context.router.push(newList[0].props.children.props.to);
        }
        return (
        <div className="v-app-wrap">
            <TopNav/>
            <div className="v-main-container">
                <ul className='v-launch-list'>
                    {newList}
                </ul>
                <div className="v-main-wrap">
                    {this.props.children}
                </div>
            </div>
        </div>
        )
    }

    //componentDidUpdate(){
    //    const {groups} = this.props;
    //    let newList = [];
    //    let code = {};
    //    this.getShopList(groups,newList,code);
    //    if(newList && newList.length == 1){
    //        this.context.router.push(newList[0].props.children.props.to);
    //    }
    //}

    componentWillMount() {
        const {appState} = this.props;
        // 如果应用状态没有加载，则加载状态。包括当前用户信息、系统配置等。
        if (!appState.appLoaded) {
            this.props.loadAppInitialState();
            return;
        }
    }

    componentWillReceiveProps(newProps) {
        const {appState, error, userSettings,groups, listGroupsRequest} = newProps;
        if (!appState.appLoaded) {
            return;
        }

        const {router} = this.context;
        const {currentUser} = appState;
        if (!currentUser) {
            router.push('/signin');
            return;
        }
        if (!groups.count()) {
            listGroupsRequest();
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

    getShopList(groups,newList,code){
        if (!groups || !groups.count()) {
            return null;
        }
        groups.map(group => {
            let type = group.get('type');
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
                newList.push(liOption);
            }
            const subGroups = group.get('subGroups');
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
        'userSettings'
    ],
    actionProps: [
        'setError',
        'listGroupsRequest',
        'loadAppInitialState',
        'listUserSettingRequest'
    ]
})