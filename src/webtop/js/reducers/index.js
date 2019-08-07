import * as reducerUtility from '../utilities/reducerUtility';

import appStateHandlers from './appStateHandlers';
export const appState = reducerUtility.createReducer({}, appStateHandlers);

import cpPpReportsHandlers from './cpPpReportsHandlers';
export const reportChartData = reducerUtility.createDataTableReducer(cpPpReportsHandlers);

import departmentsHandlers from './departmentsHandlers';
export const departments = reducerUtility.createReducer([], departmentsHandlers);

import devicesHandlers from './devicesHandlers';
export const devicesList = reducerUtility.createReducer([], devicesHandlers);

import dimensionHandlers from './dimensionHandlers';
export const dimension = reducerUtility.createReducer({}, dimensionHandlers);

import dimensionsHandlers from './dimensionsHandlers';
export const dimensions = reducerUtility.createDataTableReducer(dimensionsHandlers);

import dimensionsReportsHandlers from './dimensionsReportsHandlers';
export const dimensionsReports = reducerUtility.createReducer([], dimensionsReportsHandlers);

import errorHandlers from './errorHandlers';
export const error = reducerUtility.createReducer(null, errorHandlers);

import featuresHandlers from './featuresHandlers';
export const regionFeatures = reducerUtility.createReducer(null, featuresHandlers);

import fixtureHandlers from './fixtureHandlers';
export const fixtures = reducerUtility.createDataTableReducer(fixtureHandlers);

import groupHandlers from './groupHandlers';
export const groups = reducerUtility.createDataTableReducer(groupHandlers);

import importingFeedsHandlers from './importingFeedsHandlers';
export const importFeedList = reducerUtility.createReducer(null, importingFeedsHandlers);

import issueHandlers from './issueHandlers';
export const pendingIssues = reducerUtility.createReducer([], issueHandlers);

import listHandlers from './listHandlers';
export const issueTypesOrReasons = reducerUtility.createReducer([], listHandlers);

import metricsSetHandlers from './metricsSetHandlers';
export const metrics = reducerUtility.createDataTableReducer(metricsSetHandlers);

// import modelHandlers from './modelHandlers';
// export const models = reducerUtility.createDataTableReducer(modelHandlers);

import notificationHandlers from './notificationHandlers';
export const notifications = reducerUtility.createReducer({}, notificationHandlers);

import partHandlers from './partHandlers';
export const parts = reducerUtility.createDataTableReducer(partHandlers);

import outputHandlers from './outputHandlers';
export const output = reducerUtility.createDataTableReducer(outputHandlers);

import partGroupHandlers from './partGroupHandlers';
export const partGroups = reducerUtility.createDataTableReducer(partGroupHandlers);

import pendingIssuesCountHandlers from './pendingIssuesCountHandlers';
export const pendingIssuesCount = reducerUtility.createReducer(0, pendingIssuesCountHandlers);

import plantHandlers from './plantHandlers';
export const plants = reducerUtility.createDataTableReducer(plantHandlers);

import projectHandlers from './projectHandlers';
export const projects = reducerUtility.createDataTableReducer(projectHandlers);

import qualificationRateHandlers from './qualificationRateHandlers';
export const qualificationRate = reducerUtility.createReducer(null, qualificationRateHandlers);

import regionHandlers from './regionHandlers';
export const regions = reducerUtility.createDataTableReducer(regionHandlers);

import reportsHandlers from './reportsHandlers';
export const reports = reducerUtility.createReducer([], reportsHandlers);

import reportTemplatesHandlers from './reportTemplatesHandlers';
export const reportTemplates = reducerUtility.createDataTableReducer(reportTemplatesHandlers);

import repositoriesHandlers from './repositoriesHandlers';
export const repositories = reducerUtility.createReducer(null, repositoriesHandlers);

import stationHandlers from './stationHandlers';
export const stations = reducerUtility.createDataTableReducer(stationHandlers);

import stationGroupHandlers from './stationGroupHandlers';
export const stationGroups = reducerUtility.createDataTableReducer(stationGroupHandlers);

import stationsReportsHandlers from './stationsReportsHandlers';
export const stationsReports = reducerUtility.createReducer([], stationsReportsHandlers);

import summaryReportsHandlers from './summaryReportsHandlers';
export const summaryReports = reducerUtility.createReducer([], summaryReportsHandlers);

import systemSettingHandlers from './systemSettingHandlers';
export const systemSettings = reducerUtility.createReducer([], systemSettingHandlers);

import unreadNotificationHandlers from './unreadNotificationHandlers';
export const unreadNotifications = reducerUtility.createReducer({}, unreadNotificationHandlers);

import userHandlers from './userHandlers';
export const users = reducerUtility.createDataTableReducer(userHandlers);

import userSettingHandlers from './userSettingHandlers';
export const userSettings = reducerUtility.createDataTableReducer(null, userSettingHandlers);

export * from './antdLangHandlers';

export * from './langReducer';
