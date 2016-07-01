import React, {Component, PropTypes} from 'react';
import {Link} from 'react-router';
import * as reduxUtility from '../utilities/reduxUtility';

import ShopSwitch from '../components/ShopSwitch';
import TopMenu from '../components/TopMenu';

class TopNav extends Component {
    render() {
        const {lang,shopId,current} = this.props;
        const data = [{
            id: 'index',
            url: `/shops/${shopId}/index`,
            name: lang.dashboard
        },{
            id: 'parts',
            url: `/shops/${shopId}/parts`,
            name: lang.part
        },{
            id: 'fixture',
            url: `/shops/${shopId}/fixture`,
            name: lang.fixture
        }];
        let shopSwitchHtml = '',topMenuHtml = '';
        if(shopId){
            shopSwitchHtml = <div className="v-launch-shop">
                        <ShopSwitch shopId={shopId}></ShopSwitch>
                    </div>;
            topMenuHtml = <div className='v-menu'>
                        <TopMenu data={data} current={current}></TopMenu>
                    </div>;
        }
        return (
            <div className="v-top-nav">
                <div className="v-logo"><Link to="/launchpad">iDAS</Link></div>
                {shopSwitchHtml}
                {topMenuHtml}
                <ul className="v-account-nav-list">
                    <li><Link to="/admin">{lang.managements}</Link></li>
                    <li><Link to="/signout">{lang.signout}</Link></li>
                </ul>
            </div>
        )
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