import React, {Component, PropTypes} from 'react';
import {Link} from 'react-router';
import * as reduxUtility from '../utilities/reduxUtility';

import ShopSwitch from '../components/ShopSwitch';

class TopNav extends Component {
    render() {
        const {lang,shopId} = this.props;
        let shopSwitch = '';
        if(shopId !== undefined){
            shopSwitch = <div className="v-launch-shop">
                <ShopSwitch shopId={shopId}></ShopSwitch>
            </div>;
        }
        return (
            <div className="v-top-nav">
                <div className="v-logo">iDAS</div>
                {shopSwitch}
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