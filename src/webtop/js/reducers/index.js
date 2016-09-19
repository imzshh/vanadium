import * as reducerUtility from '../utilities/reducerUtility';

import appStateHandlers from './appStateHandlers';
export const appState = reducerUtility.createReducer({}, appStateHandlers);

import cpPpReportsHandlers from './cpPpReportsHandlers';
export const reportChartData = reducerUtility.createDataTableReducer(cpPpReportsHandlers);

import departmentsHandlers from './departmentsHandlers';
export const departments = reducerUtility.createReducer([],departmentsHandlers);

import devicesHandlers from './devicesHandlers';
export const devicesList = reducerUtility.createReducer([],devicesHandlers);

import errorHandlers from './errorHandlers';
export const error = reducerUtility.createReducer(null, errorHandlers);

import featureHandlers from './featureHandlers';
export const dimensions = reducerUtility.createDataTableReducer(featureHandlers);

import fixtureHandlers from './fixtureHandlers';
export const fixtures = reducerUtility.createDataTableReducer(fixtureHandlers);

import groupHandlers from './groupHandlers';
export const groups = reducerUtility.createDataTableReducer(groupHandlers);

import importingFeedsHandlers from './importingFeedsHandlers';
export const importFeedList = reducerUtility.createReducer(null, importingFeedsHandlers);

import modelHandlers from './modelHandlers';
export const models = reducerUtility.createDataTableReducer(modelHandlers);

import monitoringManagementsHandlers from './monitoringManagementsHandlers';
export const monitoringsList = reducerUtility.createReducer([],monitoringManagementsHandlers);

import regionHandlers from './regionHandlers';
export const regions = reducerUtility.createDataTableReducer(regionHandlers);

import reportsHandlers from './reportsHandlers';
export const reports = reducerUtility.createReducer([], reportsHandlers);

import qualificationRateHandlers from './qualificationRateHandlers';
export const qualificationRate = reducerUtility.createReducer(null, qualificationRateHandlers);

import regionFeaturesHandlers from './regionFeaturesHandlers';
export const regionFeatures = reducerUtility.createReducer(null, regionFeaturesHandlers);

import regionsManagementHandlers from './regionsManagementHandlers';
export const regionsList = reducerUtility.createReducer([], regionsManagementHandlers);

import systemSettingHandlers from './systemSettingHandlers';
export const systemSettings = reducerUtility.createReducer([], systemSettingHandlers);

import tendencyMetricsHandlers from './tendencyMetricsHandlers';
export const tendencyMetrics = reducerUtility.createDataTableReducer(tendencyMetricsHandlers);

import userHandlers from './userHandlers';
export const users = reducerUtility.createDataTableReducer(userHandlers);

import userSettingHandlers from './userSettingHandlers';
export const userSettings = reducerUtility.createDataTableReducer(null, userSettingHandlers);

export * from './langReducer';
