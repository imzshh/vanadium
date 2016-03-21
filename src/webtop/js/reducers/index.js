import * as reducerUtility from '../utilities/reducerUtility';

import currentUserHandlers from './currentUserHandlers';
export const currentUser = reducerUtility.createReducer(null, currentUserHandlers);

import errorHandlers from './errorHandlers';
export const error = reducerUtility.createReducer(null, errorHandlers);

import ordersHandlers from './modelHandlers';
export const orders = reducerUtility.createDataTableReducer(ordersHandlers);

export * from './langReducer';
