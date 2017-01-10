import * as reducerUtility from '../utilities/reducerUtility';

import appStateHandlers from './appStateHandlers';
export const appState = reducerUtility.createReducer({}, appStateHandlers);

import cpPpReportsHandlers from './cpPpReportsHandlers';
export const reportChartData = reducerUtility.createDataTableReducer(cpPpReportsHandlers);

import departmentsHandlers from './departmentsHandlers';
export const departments = reducerUtility.createReducer([],departmentsHandlers);

import devicesHandlers from './devicesHandlers';
export const devicesList = reducerUtility.createReducer([],devicesHandlers);

import dimensionsHandlers from './dimensionsHandlers';
export const dimensions = reducerUtility.createDataTableReducer(dimensionsHandlers);

import dimensionsReportsHandlers from './dimensionsReportsHandlers';
export const dimensionsReports = reducerUtility.createReducer([],dimensionsReportsHandlers);

import errorHandlers from './errorHandlers';
export const error = reducerUtility.createReducer(null, errorHandlers);

import groupHandlers from './groupHandlers';
export const groups = reducerUtility.createDataTableReducer(groupHandlers);

import importingFeedsHandlers from './importingFeedsHandlers';
export const importFeedList = reducerUtility.createReducer(null, importingFeedsHandlers);

import listHandlers from './listHandlers';
export const issueTypesOrReasons = reducerUtility.createReducer([], listHandlers);

import modelHandlers from './modelHandlers';
export const models = reducerUtility.createDataTableReducer(modelHandlers);

import issueHandlers from './issueHandlers';
export const pendingIssues = reducerUtility.createReducer([], issueHandlers);

import regionHandlers from './regionHandlers';
export const regions = reducerUtility.createDataTableReducer(regionHandlers);

import reportsHandlers from './reportsHandlers';
export const reports = reducerUtility.createReducer([], reportsHandlers);

import repositoriesHandlers from './repositoriesHandlers';
export const repositories = reducerUtility.createReducer(null, repositoriesHandlers);

import partHandlers from './partHandlers';
export const parts = reducerUtility.createReducer(null, partHandlers);

import partGroupHandlers from './partGroupHandlers';
export const partGroups = reducerUtility.createReducer(null, partGroupHandlers);

import qualificationRateHandlers from './qualificationRateHandlers';
export const qualificationRate = reducerUtility.createReducer(null, qualificationRateHandlers);

import featuresHandlers from './featuresHandlers';
export const regionFeatures = reducerUtility.createReducer(null, featuresHandlers);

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

import metricsSetHandlers from './metricsSetHandlers';
export const metrics = reducerUtility.createDataTableReducer(metricsSetHandlers);

import userHandlers from './userHandlers';
export const users = reducerUtility.createDataTableReducer(userHandlers);

import userSettingHandlers from './userSettingHandlers';
export const userSettings = reducerUtility.createDataTableReducer(null, userSettingHandlers);

export * from './langReducer';
