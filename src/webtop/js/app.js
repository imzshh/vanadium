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

// Page的引用，按照字母顺序排序
import CorrelationPage from './pages/CorrelationPage';
import CorrelationReportPage from './pages/CorrelationReportPage';
import CpPpPage from './pages/CpPpPage';
import CpPpReportPage from './pages/CpPpReportPage';
import DashboardPage from './pages/DashboardPage';
import DepartmentManagementPage from './pages/DepartmentManagementPage';
import EditPasswordPage from './pages/EditPasswordPage';
import HistogramPage from './pages/HistogramPage';
import HistogramReportPage from './pages/HistogramReportPage';
import ImportingFeedsPage from './pages/ImportingFeedsPage';
import ParetoPage from './pages/ParetoPage';
import QualificationRatePage from './pages/QualificationRatePage'
import QualificationRateReportPage from './pages/QualificationRateReportPage'
import SigninPage from './pages/SigninPage';
import SignoutPage from './pages/SignoutPage';
import SystemSettingPage from './pages/SystemSettingPage';
import TendencyPage from './pages/TendencyPage';
import TendencyReportPage from './pages/TendencyReportPage';
import UserManagementPage from './pages/UserManagementPage';
import WebtopApp from './containers/WebtopApp';
import ExportReportContainer from './containers/ExportReportContainer';


class Root extends Component {
    render() {
        return (
            <Provider store={this.props.store}>
                <Router>
                    <Route path="/" component={WebtopApp}>

                        <Route path="/correlation" component={CorrelationPage}/>
                        <Route path="/cpPp" component={CpPpPage}/>
                        <Route path="/departmentManagement" component={DepartmentManagementPage}/>
                        <Route path="/editPassword" component={EditPasswordPage}/>
                        <Route path="/histogram" component={HistogramPage}/>

                        <Route path="/importingFeeds" component={ImportingFeedsPage}/>
                        <Route path="/pareto" component={ParetoPage}/>
                        <Route path="/qualificationRate" component={QualificationRatePage}/>
                        <Route path="/systemSetting" component={SystemSettingPage}/>
                        <Route path="/tendency" component={TendencyPage}/>
                        <Route path="/userManagement" component={UserManagementPage}/>
                    </Route>
                    <Route path="/dashboard" component={DashboardPage}/>
                    <Router path="/exportReports" component={ExportReportContainer}>
                        <Route path="/correlationReport" component={CorrelationReportPage}/>
                        <Route path="/cpPpReport" component={CpPpReportPage}/>
                        <Route path="/qualificationRateReport" component={QualificationRateReportPage}/>
                        <Route path="/tendencyReport" component={TendencyReportPage}/>
                        <Route path="/histogramReport" component={HistogramReportPage}/>
                    </Router>
                    <Route path="/signin" component={SigninPage}/>
                    <Route path="/signout" component={SignoutPage}/>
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
run(initState);

