/**
 * Created by benyue.liu on 2016/5/23.
 */
import * as apiUtility from '../utilities/apiUtility';
import * as jsonUtility from '../utilities/jsonUtility.js';
import * as typeUtility from '../utilities/typeUtility.js';

if (__MOCK_API__) {
    var idSeed = 1024;
}

export function listActivities(modelId) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {
                    activities: []
                }
            });
        });
    }
    var requestOptions = {
        endPoint: `/dcas/models/${modelId}/activities`
    };
    return apiUtility.get(requestOptions).then(response => {
        let body = response.body.activities;
        body.forEach(activity => {
            if (typeUtility.isString(activity.detail)) {
                activity.detail = jsonUtility.parse(activity.detail);
            }
        });
        return response;
    });
}

export function addActivity(options) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {
                    activity: {}
                }
            });
        });
    }
    if (!typeUtility.isString(options.activity.detail)) {
            options.activity.detail = jsonUtility.stringify(options.activity.detail);
        }
    var requestOptions = {
        endPoint: `/dcas/models/${options.modelId}/activities`,
        body: options
    };
    return apiUtility.post(requestOptions);
}

export function editActivity(options) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {
                    activity: {}
                }
            });
        });
    }
    if (!typeUtility.isString(options.activity.detail)) {
            options.activity.detail = jsonUtility.stringify(options.activity.detail);
        }
    var requestOptions = {
        endPoint: `/dcas/models/${options.modelId}/activities/${options.activityId}`,
        body: options
    };
    return apiUtility.post(requestOptions);
}

export function deleteActivity(activityId) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {}
            });
        });
    }
    var requestOptions = {
        endPoint: `/activities/${activityId}`
    };
    return apiUtility.del(requestOptions);
}

export function listComparisonOfActivities(options) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {}
            });
        });
    }
    var requestOptions = {
        endPoint: `/dcas/activities/${options.activityId}/dimensionStatisticComparisons`,
        body: options
    };
    return apiUtility.get(requestOptions);
}

export function listDimensionMetricSet(options) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {}
            });
        });
    }
    var requestOptions = {
        endPoint: `/dcas/activities/${options.activityId}/dimensionMetricSet`,
        body: options
    };
    return apiUtility.get(requestOptions);
}