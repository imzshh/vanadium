/**
 * Created by Administrator on 2016/6/14.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Link,message} from 'react-router';

import TopNav from '../components/TopNav';

class LaunchpadPage extends Component {

    constructor(props){
        super(props);
        this.firstShopId = null;
    }

    render(){
        const {groups} = this.props;
        let newList = [],code = {};
        this.getShopList(groups,newList,code);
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
            if(this.firstShopId && newList.length == 1){
                const url = `/shops/${this.firstShopId}/parts`;
                this.context.router.push(url);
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
                if(!this.firstShopId){
                    this.firstShopId = group.get('id');
                }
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
    ],
    actionProps: [
        'setError',
        'listGroupsRequest',
        'loadAppInitialState',
        'listUserSettingRequest'
    ]
})