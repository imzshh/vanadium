import React, {Component, PropTypes} from 'react';
import {Link} from 'react-router';
import * as reduxUtility from '../utilities/reduxUtility';
import {Menu} from 'antd';
const SubMenu = Menu.SubMenu;
import ShopSwitch from '../components/ShopSwitch';
import NavMenu from '../components/NavMenu';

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
    },{
        id: 'PSProcess',
        url: `/shops/${shopId}/PSProcess`,
        name: lang.psProcess
    }];
}

class TopNav extends Component {
    render() {
        const {lang,shopId,current,context,appState} = this.props;
        let userSettingHtml = '';
        const menuStyle = {
            backgroundColor: '#EFEFEF'
        };
        if(appState.appLoaded && appState.currentUser){
            if(appState.currentUser.name){
                userSettingHtml = <Menu mode="horizontal" style={menuStyle} className='v-navMenu-li-border'>
                    <SubMenu title={appState.currentUser.name}>
                        <Menu.Item key="personalSettings">
                            <Link to="/personalSettings">{lang.personalSettings}</Link>
                        </Menu.Item>
                        <Menu.Item key="admin">
                            <Link to="/admin">{lang.managements}</Link>
                        </Menu.Item>
                        <Menu.Item key="signout">
                            <Link to="/signout">{lang.signout}</Link>
                        </Menu.Item>
                    </SubMenu>
                </Menu>;
            }
        }else{
            return null;
        }
        const data = getNavData(shopId,lang);
        let selectKey = current || data[0].id;
        data.forEach(item => {
            if(current && current.indexOf(item.id) != -1){
                selectKey = item.id;
            }
        });
        let shopSwitchHtml = '',topMenuHtml = '';
        if(shopId){
            shopSwitchHtml = <div className="v-launch-shop">
                        <ShopSwitch shopId={shopId}></ShopSwitch>
                    </div>;
            topMenuHtml = <div className='v-menu v-nav-no-border-bottom'>
                        <NavMenu data={data} current={selectKey} context={context}></NavMenu>
                    </div>;
        }
        return (
            <div className="v-one-level-menu">
                <div className="v-logo"><Link to="/launchpad">iDAS</Link></div>
                {shopSwitchHtml}
                {topMenuHtml}
                <ul className="v-account-nav-list">
                    {userSettingHtml}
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