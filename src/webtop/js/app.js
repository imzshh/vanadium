import './utilities/console.js';
import { getAccessToken } from './utilities/webtopUtility';
import React, { Component } from 'react';
import ReactDOM from 'react-dom';
import { Provider } from 'react-redux';

import { hashHistory, IndexRoute, Redirect, Router, Route } from 'react-router';

import configureStore from './store/configureStore';

// Page的引用，按照字母顺序排序
import ActivityManagementPage from './pages/ActivityManagementPage';
import AccountActivationPage from './pages/AccountActivationPage';
import AdjustmentPage from './pages/AdjustmentPage';
import AlarmEventsPage from './pages/AlarmEventsPage';
import AlarmSettingPage from './pages/AlarmSettingPage';
import BatchPartPermissionsPage from './pages/BatchPartPermissionsPage';
import CalibrationPage from './pages/CalibrationPage';
import CaseLibraryPage from './pages/CaseLibraryPage';
import CiiPage from './pages/CIIPage';
import CIIReportPage from './pages/CIIReportPage';
import ControlChartPage from './pages/ControlChartPage';
import CorrelationMatrixPage from './pages/CorrelationMatrixPage';
import CorrelationOrderPage from './pages/CorrelationOrderPage';
import CorrelationPage from './pages/CorrelationPage';
import CorrelationReportPage from './pages/CorrelationReportPage';
import CorrelationScatterPage from './pages/CorrelationScatterPage';
import CorrelationTrendChartPage from './pages/CorrelationTrendChartPage';
import CpPpPage from './pages/CpPpPage';
import CrossCorrelationPartsPage from './pages/CrossCorrelationPartsPage';
import DataDetailsPage from './pages/DataDetailsPage';
import DataGridPage from './pages/DataGridPage';
import DepartmentManagementPage from './pages/DepartmentManagementPage';
import EditPasswordPage from './pages/EditPasswordPage';
import EditPointChartPage from './pages/EditPointChartPage';
import EditSamplePage from './pages/EditSamplePage';
import EditStationChartPage from './pages/EditStationChartPage';
import EditSummaryChartPage from './pages/EditSummaryChartPage';
import RetrievePasswordPage from './pages/RetrievePasswordPage';
import FixturesPage from './pages/FixturesPage';
import InitiatingProcessPage from './pages/InitiatingProcessPage';
import IssueListContainer from './pages/IssueListContainer';
import IssueListSection from './pages/IssueListSection';
import HistogramPage from './pages/HistogramPage';
import HistogramReportPage from './pages/HistogramReportPage';
import IssueTypeManagementPage from './pages/IssueTypeManagementPage';
import IssueReasonManagementPage from './pages/IssueReasonManagementPage';
import ImportingFeedsPage from './pages/ImportingFeedsPage';
import ImportSamplesPage from './pages/ImportSamplesPage';
import LiteVersionInfoPage from './pages/LiteVersionInfoPage';
import MonitoringLevelManagementPage from './pages/MonitoringLevelManagementPage';
import MonitoringManagementPage from './pages/MonitoringManagementPage';
import NotificationDetailsPage from './pages/NotificationDetailsPage';
import NotificationListPage from './pages/NotificationListPage';
import NotificationPage from './pages/NotificationPage';
import OperationLogPage from './pages/OperationLogPage';
import OutputTargetManagementPage from './pages/OutputTargetManagementPage';
import OutputTaskManagementPage from './pages/OutputTaskManagementPage';
import OnlineUsersPage from './pages/OnlineUsersPage';
import ParetoPage from './pages/ParetoPage';
import ParetoReportPage from './pages/ParetoReportPage';
import PartGroupInformationPage from './pages/PartGroupInformationPage';
import PartHomePage from './pages/PartHomePage';
import PartPage from './pages/PartPage';
import PartPermissionsPage from './pages/PartPermissionsPage';
import PersonalBasicInfoPage from './pages/PersonalBasicInfoPage';
import PersonalSettingsPage from './pages/PersonalSettingsPage';
import PlantManagementPage from './pages/PlantManagementPage';
import PlantUsersManagementPage from './pages/PlantUsersManagementPage';
import PointChartReportPage from './pages/PointChartReportPage';
import PointChartPage from './pages/PointChartPage';
import PointsDetailsPage from './pages/PointsDetailsPage';
import PointsIndexPage from './pages/PointsIndexPage';
import ProblemSolvingProcessPage from './pages/ProblemSolvingProcessPage';
import ProductQualityPage from './pages/ProductQualityPage';
import ProjectManagementPage from './pages/ProjectManagementPage';
import ProjectReportsPage from './pages/ProjectReportsPage';
import ProjectsPage from './pages/ProjectsPage';
import QualificationRatePage from './pages/QualificationRatePage';
import QualificationRateReportPage from './pages/QualificationRateReportPage';
import RelatedDimensionPage from './pages/RelatedDimensionPage';
import RelatedPartPage from './pages/RelatedPartPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import RolesManagementPgae from './pages/RolesManagementPgae';
import SampleDetailPage from './pages/SampleDetailPage';
import SampleManagementPage from './pages/SampleManagementPage';
import SamplesPage from './pages/SamplesPage';
import SampleRecordingPage from './pages/SampleRecordingPage';
import PartSettingPage from './pages/PartSettingPage';
import SkeletonChartPage from './pages/SkeletonChartPage';
import ShiftManagementPage from './pages/ShiftManagementPage';
import SigninPage from './pages/SigninPage';
import SignoutPage from './pages/SignoutPage';
import SignupPage from './pages/SignupPage';
import SixSigmaChartPage from './pages/SixSigmaChartPage';
import StationFixturesReportPage from './pages/StationFixturesReportPage';
import StationsPage from './pages/StationsPage';
import StatisticalSettingsPage from './pages/StatisticalSettingsPage';
import SummaryChartsPage from './pages/SummaryChartsPage';
import SystemInitializePage from './pages/SystemInitializePage';
import SystemSettingPage from './pages/SystemSettingPage';
import TendencyPage from './pages/TendencyPage';
import TendencyReportPage from './pages/TendencyReportPage';
import UserManagementPage from './pages/UserManagementPage';
import ViewIssueDetailPage from './pages/ViewIssueDetailPage';
import ViewPointChartPage from './pages/ViewPointChartPage';
import ViewStationChartPage from './pages/ViewStationChartPage';
import ViewSummaryChartPage from './pages/ViewSummaryChartPage';

import ArchivedReportDetailsPage from './report/ArchivedReportDetailsPage';
import EditReportPage from './report/EditReportPage';
import ExportReportArchivePage from './report/ExportReportArchivePage';
import ExportReportTemplatePage from './report/ExportReportTemplatePage';
import MakeReportPage from './report/MakeReportPage';
import PreviewReportTemplatePage from './report/PreviewReportTemplatePage';
import ReportArchivePage from './report/ReportArchivePage';
import ReportListPage from './report/ReportListPage';
import ReportPage from './report/ReportPage';
import SingleArchivedReportDetailsPage from './report/SingleArchivedReportDetailsPage';
import LatestArchivedReportScreenshotsPage from './report/LatestArchivedReportScreenshotsPage';
import ViewReportPage from './report/ViewReportPage';

import WebtopApp from './containers/WebtopApp';
import AdministrationContainer from './containers/AdministrationContainer';
import ExportReportContainer from './containers/ExportReportContainer';
import ViewReportContainer from './containers/ViewReportContainer';

class Root extends Component {
    render() {
        return (
            <Provider store={this.props.store}>
                <Router ref="router" history={hashHistory}>
                    <Route path="/" component={WebtopApp}>
                        <Route path="liteInfo" component={LiteVersionInfoPage} />
                        <Route path="notifications" component={NotificationPage}>
                            <Route path="all" component={NotificationListPage} />
                            <Route path="unread" component={NotificationListPage} />
                            <Route path=":notificationId" component={NotificationDetailsPage} />
                        </Route>
                        {/*<Route path="reports" component={ReportListPage}/>*/}
                        {/* <Route path="reports" component={ReportPage}>
                            <Route path=":reportId" component={ViewReportPage}/>
                            <Route path=":reportId/edit" component={MakeReportPage}/>
                        </Route> */}
                        {/*<Route path="summary" component={SummaryChartsPage}>*/}
                        {/*<Route path="new" component={EditSummaryChartPage}/>*/}
                        {/*<Route path=":reportId" component={ViewSummaryChartPage}/>*/}
                        {/*<Route path=":reportId/edit" component={EditSummaryChartPage}/>*/}
                        {/*</Route>*/}
                        <Route path="stations" component={StationsPage}>
                            <Route path="stationFixturesReport" component={StationFixturesReportPage} />
                            <Route path="(:stationId/)stationFixturesReport" component={StationFixturesReportPage}>
                                <Route path="new" component={EditStationChartPage} />
                                <Route path=":stationReportId" component={ViewStationChartPage} />
                                <Route path=":stationReportId/edit" component={EditStationChartPage} />
                            </Route>
                            <Route path="fixtures" component={FixturesPage} />
                            <Route path="(:stationId/)fixtures" component={FixturesPage} />
                            <Route path="(:stationId/)fixtures/:fixtureId" component={FixturesPage}>
                                <Route path="calibrations" component={CalibrationPage} />
                                <Route path="adjustments" component={AdjustmentPage} />
                                <Route path="relatedDimensions" component={RelatedDimensionPage} />
                                <Route path="relatedParts" component={RelatedPartPage} />
                            </Route>
                        </Route>
                        <Route path="PSProcess" component={ProblemSolvingProcessPage}>
                            <Route path="caseLibrary" component={CaseLibraryPage} />
                            <Route path="caseLibrary/:issueId" component={ViewIssueDetailPage} />
                            <Route path="issues" component={IssueListContainer}>
                                <Route path="my-participated" component={IssueListSection} />
                                <Route path="my-pending" component={IssueListSection} />
                                <Route path="open" component={IssueListSection} />
                                <Route path="canceled" component={IssueListSection} />
                                <Route path="draft" component={IssueListSection} />
                            </Route>
                            <Route path="issues/:issueId" component={ViewIssueDetailPage} />
                            <Route path="initiatingProcess" component={InitiatingProcessPage} />
                        </Route>
                        <Route path="parts" component={PartHomePage} />
                        <Route path="parts/:partId(/regions/:regionId)" component={PartPage}>
                            <Route path="correlation" component={CorrelationPage}>
                                <Route path="correlationMatrix" component={CorrelationMatrixPage} />
                                <Route path="correlationOrder" component={CorrelationOrderPage} />
                                <Route path="correlationScatter" component={CorrelationScatterPage} />
                                <Route path="correlationTrendChart" component={CorrelationTrendChartPage} />
                                <Route path="crossCorrelationParts" component={CrossCorrelationPartsPage} />
                            </Route>
                            <Route path="details" component={DataDetailsPage}>
                                <Route path="activityManagement" component={ActivityManagementPage} />
                                <Route path="alarmEvents" component={AlarmEventsPage} />
                                <Route path="cii" component={CiiPage} />
                                <Route path="cpPp" component={CpPpPage} />
                                <Route path="dataGrid" component={DataGridPage} />
                                <Route path="pareto" component={ParetoPage} />
                                <Route path="productQuality" component={ProductQualityPage} />
                                <Route path="qualificationRate" component={QualificationRatePage} />
                                <Route path="sixSigmaChart" component={SixSigmaChartPage} />
                            </Route>
                            <Route path="partSetting" component={PartSettingPage}>
                                <Route path="alarmSetting" component={AlarmSettingPage} />
                                <Route path="alarmSetting/new" component={AlarmSettingPage} />
                                <Route path="alarmSetting/:alarmId" component={AlarmSettingPage} />
                                <Route path="monitoringManagement" component={MonitoringManagementPage} />
                                <Route path="partPermissions" component={PartPermissionsPage} />
                                <Route path="partGroupInfo" component={PartGroupInformationPage} />
                            </Route>
                            {/*<Route path="pointChart" component={PointChartPage}>*/}
                            {/*<Route path="new" component={EditPointChartPage}/>*/}
                            {/*<Route path=":reportId" component={ViewPointChartPage}/>*/}
                            {/*<Route path=":reportId/edit" component={EditPointChartPage}/>*/}
                            {/*</Route>*/}
                            <Route path="points" component={PointsIndexPage} />
                            <Route path="points/:pointId" component={PointsDetailsPage}>
                                <Route path="controlChart" component={ControlChartPage} />
                                <Route path="histogram" component={HistogramPage} />
                                <Route path="tendency" component={TendencyPage} />
                            </Route>
                            <Route path="reports" component={ReportListPage} />
                            <Route path="reports" component={ReportPage}>
                                <Route path="new" component={MakeReportPage} />
                                <Route path=":reportId" component={ViewReportPage} />
                                <Route path=":reportId/edit" component={EditReportPage} />
                            </Route>
                            <Route path="samples" component={SamplesPage}>
                                <Route path=":sampleId/edit" component={EditSamplePage} />
                                <Route path="sampleDetail/:sampleId" component={SampleDetailPage} />
                                <Route path="sampleManagement" component={SampleManagementPage} />
                                <Route path="recordSamples" component={SampleRecordingPage} />
                                <Route path="import" component={ImportSamplesPage} />
                            </Route>
                            {/*<Route path="skeleton" component={SkeletonChartPage}/>*/}
                            {/*<Route path="skeleton/:skeletonId" component={SkeletonChartPage}/>*/}
                        </Route>
                        <Route path="projects(/:projectId)" component={ProjectsPage}>
                            <Route path="reports" component={ProjectReportsPage} />
                        </Route>
                    </Route>
                    <Route path="/admin" component={AdministrationContainer}>
                        <Route path="batchPartPermissions" component={BatchPartPermissionsPage} />
                        <Route path="departments" component={DepartmentManagementPage}>
                            <Route path=":departmentId" component={DepartmentManagementPage} />
                        </Route>
                        <Route path="importingFeeds" component={ImportingFeedsPage} />
                        <Route path="monitoringLevels" component={MonitoringLevelManagementPage} />
                        <Route path="issueTypes" component={IssueTypeManagementPage} />
                        <Route path="issueReasons" component={IssueReasonManagementPage} />
                        <Route path="plants" component={PlantManagementPage}>
                            <Route path=":plantId" component={PlantManagementPage} />
                        </Route>
                        <Route path="ouputTargetManagment" component={OutputTargetManagementPage} />
                        <Route path="ouputTaskManagment" component={OutputTaskManagementPage} />
                        <Route path="plantUsers" component={PlantUsersManagementPage}>
                            <Route path=":plantId" component={PlantUsersManagementPage} />
                        </Route>
                        <Route path="projects" component={ProjectManagementPage}>
                            <Route path=":projectId" component={ProjectManagementPage} />
                        </Route>
                        <Route path="roles" component={RolesManagementPgae}>
                            <Route path=":roleId" component={RolesManagementPgae} />
                        </Route>
                        <Route path="shiftSettings" component={ShiftManagementPage} />
                        <Route path="statisticalSettings" component={StatisticalSettingsPage} />
                        <Route path="systemSettings" component={SystemSettingPage} />
                        <Route path="onlineUsers" component={OnlineUsersPage} />
                        <Route path="operationLogs" component={OperationLogPage} />
                        <Route path="users" component={UserManagementPage}>
                            <Route path=":userId" component={UserManagementPage} />
                        </Route>
                    </Route>
                    <Route path="widgets" component={ViewReportContainer}>
                        <Route path="reports/:reportId" component={ViewReportPage} />
                        <Route path="reports/:reportId/view" component={PreviewReportTemplatePage} />
                        <Route path="reports/:reportId/edit" component={EditReportPage} />
                        <Route path="reports/:reportId/isArchive/:isArchive" component={ReportArchivePage} />
                        <Route path="reportArchives/:reportArchiveId" component={ArchivedReportDetailsPage} />
                        <Route path="reportArchives/:reportArchiveId/single" component={SingleArchivedReportDetailsPage} />
                        <Route path="latestArchivedReportScreenshots" component={LatestArchivedReportScreenshotsPage} />
                    </Route>
                    <Route path="/exportReports" component={ExportReportContainer}>
                        <Route path="/ciiReport" component={CIIReportPage} />
                        <Route path="/correlationReport" component={CorrelationReportPage} />
                        <Route path="/histogramReport" component={HistogramReportPage} />
                        <Route path="/paretoReport" component={ParetoReportPage} />
                        <Route path="pointChartReport/:reportId(/options/:options)" component={PointChartReportPage} />
                        <Route path="reportArchive/:reportArchiveId" component={ExportReportArchivePage} />
                        <Route path="reportTemplate/:reportId(/options/:options)" component={ExportReportTemplatePage} />
                        <Route path="/qualificationRateReport" component={QualificationRateReportPage} />
                        <Route path="/tendencyReport" component={TendencyReportPage} />
                    </Route>
                    <Route path="/accountActivation" component={AccountActivationPage} />
                    <Route path="/retrievePassword" component={RetrievePasswordPage} />
                    <Route path="/resetPassword" component={ResetPasswordPage} />
                    <Route path="/signin" component={SigninPage} />
                    <Route path="/signout" component={SignoutPage} />
                    <Route path="/signup" component={SignupPage} />
                    <Route path="/personalSettings" component={PersonalSettingsPage}>
                        <Route path="basicInfo" component={PersonalBasicInfoPage} />
                        <Route path="editPassword" component={EditPasswordPage} />
                    </Route>
                    <Route path="system/initialize" component={SystemInitializePage} />
                </Router>
            </Provider>
        );
    }

    componentDidMount() {
        this.routerInstance = this.refs.router;
    }
}

function run() {
    if (__DEV__) {
        console.log('starting vanadium app...');
    }

    const store = configureStore(initState || {});
    let rootInstance = ReactDOM.render(<Root store={store} />, document.getElementById('app_container'));

    if (__DEV__) {
        /*
        if (module.hot) {
            require('react-hot-loader/Injection').RootInstanceProvider.injectProvider({
                getRootInstances: function () {
                    // Help React Hot Loader figure out the root component instances on the page:
                    return [rootInstance.routerInstance];
                }
            });
        }
        */

        console.log('vanadium app started.');
    }
}

const initState = {};
run(initState);

if (__DEV__) {
    console.log('Installing immutable-devtools...');
    //require('immutablejs-devtools').install();
}
