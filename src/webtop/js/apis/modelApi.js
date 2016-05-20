/**
 * Created by jianglei on 2016/4/27.
 */

import * as apiUtility from '../utilities/apiUtility';

export function getModelDetail(option) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {
                    model: null,
                }
            });
        });
    }
    var requestOptions = {
        endPoint: `/dcas/models/${option.modelId}`,
    };
    return apiUtility.get(requestOptions);
}

export function listDeletedFeatures(modelId) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {
                    features: []
                }
            });
        });
    }
    var requestOptions = {
        endPoint: `/models/${modelId}/features/deleted`
    };
    return apiUtility.get(requestOptions);
}

export function recoverFeature(featureId) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {}
            });
        });
    }
    var requestOptions = {
        endPoint: `/features/deleted/${featureId}`
    };
    return apiUtility.del(requestOptions);
}