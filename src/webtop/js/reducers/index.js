import * as reducerUtility from '../utilities/reducerUtility';

import appStateHandlers from './appStateHandlers';
export const appState = reducerUtility.createReducer({}, appStateHandlers);

import cpPpReportsHandlers from './cpPpReportsHandlers';
export const reportChartData = reducerUtility.createDataTableReducer(cpPpReportsHandlers);

import currentUserHandlers from './currentUserHandlers';
export const currentUser = reducerUtility.createReducer(null, currentUserHandlers);

import errorHandlers from './errorHandlers';
export const error = reducerUtility.createReducer(null, errorHandlers);

import groupHandlers from './groupHandlers';
export const groups = reducerUtility.createDataTableReducer(groupHandlers);

import modelHandlers from './modelHandlers';
export const models = reducerUtility.createDataTableReducer(modelHandlers);

import regionHandlers from './modelHandlers';
export const regions = reducerUtility.createDataTableReducer(regionHandlers);

import featureHandlers from './featureHandlers';
export const features = reducerUtility.createDataTableReducer(featureHandlers);

import qualificationRateHandlers from './qualificationRateHandlers';
export const qualificationRate = reducerUtility.createReducer(null, qualificationRateHandlers);

import regionFeaturesHandlers from './regionFeaturesHandlers';
export const regionFeatures = reducerUtility.createReducer(null, regionFeaturesHandlers);

import tendencyMetricsHandlers from './tendencyMetricsHandlers';
export const tendencyMetrics = reducerUtility.createDataTableReducer(tendencyMetricsHandlers);

import systemSettingHandlers from './systemSettingHandlers';
export const systemSettings = reducerUtility.createReducer([], systemSettingHandlers);

import userManagementHandlers from './userManagementHandlers';
export const userManagements = reducerUtility.createReducer([], userManagementHandlers);

export * from './langReducer';
