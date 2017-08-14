/**
 * Created by benyue.liu on 2016/9/28.
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import * as reduxUtility from '../utilities/reduxUtility';
import {Link} from 'react-router';
import {Menu,message} from 'antd';
import TopNav from '../components/TopNav';

class PersonalSettingsPage extends Component {
    render() {
        const {
            appState,
            lang,
            routes
        } = this.props;

        if (!appState.appLoaded) {
            return <div>{lang.loading}</div>;
        }
        let selectedKey = "basicInfo";
        if(routes[1]){
            selectedKey = routes[1].path;
        }
        return (
            <div className="v-app-wrap">
                <TopNav noNav={true}/>
                <div className="v-main-container">
                    <div className="v-setting-content-position">
                        <div className="v-left-nav-container">
                            <div className="v-left-nav">
                                <Menu selectedKeys={[selectedKey]}>
                                    <Menu.Item key="basicInfo"><Link to="/personalSettings/basicInfo">{lang.basicInfo}</Link></Menu.Item>
                                    <Menu.Item key="editPassword"><Link to="/personalSettings/editPassword">{lang.changePassword}</Link></Menu.Item>
                                </Menu>
                            </div>
                        </div>
                        <div className="v-right-center">
                            {this.props.children}
                        </div>
                    </div>
                </div>
            </div>
        )
    }

    componentWillMount(){
        const {appState, children} = this.props;

        if (!appState.appLoaded) {
            this.props.loadAppInitialBootData();
        }
        if(!children){
            this.context.router.push('/personalSettings/basicInfo');
        }
    }

    componentWillReceiveProps(nextProps){
        const {appState, children, error} = nextProps;
        if (!appState.appLoaded) {
            return;
        }

        if(!children){
            this.context.router.push('/personalSettings/basicInfo');
        }

        const {currentUser,signinUrl} = appState;
        if (!currentUser) {
            if(signinUrl){
                let url = signinUrl.replace("${returnUrl}",window.location.href);
                window.location.href = url;
                return;
            }
            this.context.router.push('/signin');
            return;
        }

        if (error && error !== this._lastError) {
            message.error(error.message);
            this._lastError = error;
        }
    }
}

PersonalSettingsPage.contextTypes = {
    router: PropTypes.object.isRequired
};

export default reduxUtility.connectComponent({
    component: PersonalSettingsPage,
    stateProps: [
        'appState',
        'error',
        'lang'
    ],
    actionProps: [
        'changeAppState',
        'clearError',
        'loadAppInitialBootData',
    ]
});
