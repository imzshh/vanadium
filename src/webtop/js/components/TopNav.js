import React, {Component, PropTypes} from 'react';
import {Link} from 'react-router';
import * as reduxUtility from '../utilities/reduxUtility';

import ShopSwitch from '../components/ShopSwitch';
import TopMenu from '../components/TopMenu';

class TopNav extends Component {
    render() {
        const {lang,shopId} = this.props;
        const data = [{
            id: 11,
            url: '/launchpad',
            name: '首页'
        },{
            id:12,
            url: '/launchpad',
            name: '零件'
        },{
            id:13,
            url: '/launchpad',
            name: '工装'
        }];
        let shopSwitchHtml = '',topMenuHtml = '';
        if(shopId){
            shopSwitchHtml = <div className="v-launch-shop">
                        <ShopSwitch shopId={shopId}></ShopSwitch>
                    </div>;
            topMenuHtml = <div className='v-menu'>
                        <TopMenu data={data} onMenuId={this.getMenuId.bind(this)}></TopMenu>
                    </div>;
        }
        return (
            <div className="v-top-nav">
                <div className="v-logo">iDAS</div>
                {shopSwitchHtml}
                {topMenuHtml}
                <ul className="v-account-nav-list">
                    <li><Link to="/admin">{lang.managements}</Link></li>
                    <li><Link to="/signout">{lang.signout}</Link></li>
                </ul>
            </div>
        )
    }

    getMenuId(id){
        if(this.props.onGetMenuId){
            this.props.onGetMenuId(id);
        }
    }
}

export default reduxUtility.connectComponent({
    component: TopNav,
    stateProps: [
        'appState',
        'lang'
    ],
    actionProps: [
    ]
});