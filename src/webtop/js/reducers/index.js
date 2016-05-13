import * as reducerUtility from '../utilities/reducerUtility';

import appStateHandlers from './appStateHandlers';
export const appState = reducerUtility.createReducer({}, appStateHandlers);

import cpPpReportsHandlers from './cpPpReportsHandlers';
export const reportChartData = reducerUtility.createDataTableReducer(cpPpReportsHandlers);

import devicesHandlers from './devicesHandlers';
export const devicesList = reducerUtility.createReducer([],devicesHandlers);

import errorHandlers from './errorHandlers';
export const error = reducerUtility.createReducer(null, errorHandlers);

import featureHandlers from './featureHandlers';
export const features = reducerUtility.createDataTableReducer(featureHandlers);

import groupHandlers from './groupHandlers';
export const groups = reducerUtility.createDataTableReducer(groupHandlers);

import modelHandlers from './modelHandlers';
export const models = reducerUtility.createDataTableReducer(modelHandlers);

import monitoringManagementsHandlers from './monitoringManagementsHandlers';
export const monitoringsList = reducerUtility.createReducer([],monitoringManagementsHandlers);

import regionHandlers from './regionHandlers';
export const regions = reducerUtility.createDataTableReducer(regionHandlers);

import qualificationRateHandlers from './qualificationRateHandlers';
export const qualificationRate = reducerUtility.createReducer(null, qualificationRateHandlers);

import paretoHandlers from './paretoHandlers';
export const paretoData = reducerUtility.createReducer(null, paretoHandlers);

import regionFeaturesHandlers from './regionFeaturesHandlers';
export const regionFeatures = reducerUtility.createReducer(null, regionFeaturesHandlers);

import regionsManagementHandlers from './regionsManagementHandlers';
export const regionsList = reducerUtility.createReducer([], regionsManagementHandlers);

import systemSettingHandlers from './systemSettingHandlers';
export const systemSettings = reducerUtility.createReducer([], systemSettingHandlers);

import departmentsHandlers from './departmentsHandlers';
export const departmentsList = reducerUtility.createReducer([],departmentsHandlers);

import userListHandlers from './userListHandlers';
export const userListData = reducerUtility.createReducer([],userListHandlers);

import userSettingHandlers from './userSettingHandlers';
export const userSettings = reducerUtility.createDataTableReducer(userSettingHandlers);

import tendencyMetricsHandlers from './tendencyMetricsHandlers';
export const tendencyMetrics = reducerUtility.createDataTableReducer(tendencyMetricsHandlers);

export * from './langReducer';
