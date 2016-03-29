import * as reducerUtility from '../utilities/reducerUtility';

import appStateHandlers from './appStateHandlers';
export const appState = reducerUtility.createReducer({}, appStateHandlers);

import currentUserHandlers from './currentUserHandlers';
export const currentUser = reducerUtility.createReducer(null, currentUserHandlers);

import errorHandlers from './errorHandlers';
export const error = reducerUtility.createReducer(null, errorHandlers);

import groupHandlers from './groupHandlers';
export const groups = reducerUtility.createDataTableReducer(groupHandlers);

import modelHandlers from './modelHandlers';
export const models = reducerUtility.createDataTableReducer(modelHandlers);

import regionHandlers from './regionFeaturesHandlers';
export const listRegionFeatures = reducerUtility.createDataTableReducer(regionHandlers);

export * from './langReducer';
