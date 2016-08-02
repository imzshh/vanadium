import React, {Component, PropTypes} from 'react';
import {Link} from 'react-router';
import * as reduxUtility from '../utilities/reduxUtility';

import ShopSwitch from '../components/ShopSwitch';
import TopMenu from '../components/TopMenu';

function getNavData(shopId,lang){
    return [{
        id: 'summary',
        url: `/shops/${shopId}/summary`,
        name: lang.summaryCharts
    },{
        id: 'parts',
        url: `/shops/${shopId}/parts`,
        name: lang.part
    },{
        id: 'stations',
        url: `/shops/${shopId}/stations`,
        name: lang.fixture
    }];
}

class TopNav extends Component {
    render() {
        const {lang,shopId,current,context} = this.props;
        const data = getNavData(shopId,lang);
        let shopSwitchHtml = '',topMenuHtml = '';
        if(shopId){
            shopSwitchHtml = <div className="v-launch-shop">
                        <ShopSwitch shopId={shopId}></ShopSwitch>
                    </div>;
            topMenuHtml = <div className='v-menu v-nav-no-border-bottom'>
                        <TopMenu data={data} current={current} context={context}></TopMenu>
                    </div>;
        }
        return (
            <div className="v-one-level-menu">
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