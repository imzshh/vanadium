import * as reducerUtility from '../utilities/reducerUtility';

import currentUserHandlers from './currentUserHandlers';
export const currentUser = reducerUtility.createReducer(null, currentUserHandlers);

import errorHandlers from './errorHandlers';
export const error = reducerUtility.createReducer(null, errorHandlers);

import groupHandlers from './groupHandlers';
export const groups = reducerUtility.createDataTableReducer(groupHandlers);

import modelHandlers from './modelHandlers';
export const models = reducerUtility.createDataTableReducer(modelHandlers);

import appStateHandlers from './appStateHandlers';
export const appState = reducerUtility.createReducer({}, appStateHandlers);

export * from './langReducer';
