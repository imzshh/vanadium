import React, {Component, PropTypes} from 'react';
import {Link} from 'react-router';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import {Menu} from 'antd';
const SubMenu = Menu.SubMenu;
import ShopSwitch from '../components/ShopSwitch';
import NavMenu from '../components/NavMenu';
import InvitationModal from '../components/InvitationModal';

class TopNav extends Component {
    constructor(props){
        super(props);
        this.state = {
            InvitationModalVisible: false,
        };
    }

    render() {
        const {lang,shopId,current,context,appState,groups,routes} = this.props;
        const {InvitationModalVisible} = this.state;
        let userSettingHtml = '';
        const menuStyle = {
            //backgroundColor: '#EFEFEF'
            backgroundColor: '#ffffff'
        };
        const organizationManagementNav = webtop.getOrganizationManagementNav({appState,lang});
        const systemManagementNav = webtop.getSystemManagementNav({appState,lang});
        const orgNavLen = organizationManagementNav ? organizationManagementNav.length : 0,
               sysNav = systemManagementNav ? systemManagementNav.length : 0;
        if(appState.appLoaded && appState.currentUser){
            if(appState.currentUser.name){
                userSettingHtml = <Menu mode="horizontal" style={menuStyle} className='v-navMenu-li-border'>
                    <SubMenu title={appState.currentUser.name}>
                        <Menu.Item key="personalSettings">
                            <Link to="/personalSettings">{lang.personalSettings}</Link>
                        </Menu.Item>
                        {(orgNavLen + sysNav) > 0 ? <Menu.Item key="admin">
                            <Link to="/admin">{lang.managements}</Link>
                        </Menu.Item> : []}
                        <Menu.Item key="signout">
                            <Link to="/signout">{lang.signout}</Link>
                        </Menu.Item>
                    </SubMenu>
                </Menu>;
            }
        }else{
            return null;
        }
        const data = webtop.getFirstNav({appState,groups,shopId,lang});
        let selectKey = current;
        if(data && data.length){
            selectKey = current || data[0].id;
            data.forEach(item => {
                if(current && current.indexOf(item.id) != -1){
                    selectKey = item.id;
                }
            });
        }
        let shopSwitchHtml = '',topMenuHtml = '';
        if(shopId){
            shopSwitchHtml = <div className="v-launch-shop">
                        <ShopSwitch shopId={shopId}></ShopSwitch>
                    </div>;
            topMenuHtml = <div className='v-menu v-nav-no-border-bottom'>
                        <NavMenu data={data} current={selectKey} routes={routes} routeLevel={1} context={context}></NavMenu>
                    </div>;
        }
        return (
            <div className="v-one-level-menu">
                <div className="v-logo"><Link to="/launchpad"><span>iDAS</span></Link></div>
                {shopSwitchHtml}
                {topMenuHtml}
                <span style={{float:'right',marginRight:'130px'}}>
                    <a calssName="v-invitation-a" onClick={this.handleInviteLabelClick.bind(this)}>{lang.invitation}</a>
                </span>
                <InvitationModal visible={InvitationModalVisible} onHide={this.handleInvitationModal.bind(this)}/>
                <ul className="v-account-nav-list">
                    {userSettingHtml}
                </ul>
            </div>
        )
    }

    handleInviteLabelClick(){
        this.setState({
            InvitationModalVisible : true,
        });
    }
    handleInvitationModal(){
        this.setState({
            InvitationModalVisible : false,
        });
    }

}

export default reduxUtility.connectComponent({
    component: TopNav,
    stateProps: [
        'appState',
        'groups',
        'lang'
    ],
    actionProps: [
    ]
});