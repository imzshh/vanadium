import {getAccessToken} from './utilities/webtopUtility';
import React, {Component} from 'react';
import ReactDOM from 'react-dom';
import {Provider} from 'react-redux';

import {
    IndexRoute,
    Redirect,
    Router,
    Route
} from 'react-router';


import configureStore from './store/configureStore';
import CpPpReportPage from './pages/CpPpReportPage';
import DashboardPage from './pages/DashboardPage';
import WebtopApp from './containers/WebtopApp';
import QualificationRateReportPage from './pages/QualificationRatePage'
import TendencyPage from './pages/TendencyPage';
import TendencyReportPage from './pages/TendencyReportPage';
import SigninPage from './pages/SigninPage';
import SignoutPage from './pages/SignoutPage';
import SystemSettingPage from './pages/SystemSettingPage';
import UserManagementPage from './pages/UserManagementPage';

class Root extends Component {
    render() {
        return (
            <Provider store={this.props.store}>
                <Router>
                    <Route path="/" component={WebtopApp}>
                        <Route path="/tendency" component={TendencyPage}/>
                        <Route path="/cpPpReport" component={CpPpReportPage}/>
                        <Route path="/qualificationRateReportPage" component={QualificationRateReportPage}/>
                        <Route path="/systemSettingPage" component={SystemSettingPage}/>
                        <Route path="/userManagementPage" component={UserManagementPage}/>
                    </Route>
                    <Route path="/dashboard" component={DashboardPage}/>
                    <Route path="/signin" component={SigninPage}/>
                    <Route path="/signout" component={SignoutPage}/>
                    <Route path="/tendencyReportPage" component={TendencyReportPage}/>
                </Router>
            </Provider>
        )
    }
}

function run() {
    if (__DEV__) {
        console.log("starting vanadium app...");
    }

    const store = configureStore(initState || {});
    let rootInstance = ReactDOM.render(<Root store={store}/>, document.getElementById('app_container'));


    if (__DEV__) {
        console.log("vanadium app started.")
    }
}

const initState = {};
if (getAccessToken()) {
    initState.currentUser = {};
}

run(initState);

