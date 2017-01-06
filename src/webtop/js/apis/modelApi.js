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
                    dimensions: []
                }
            });
        });
    }
    var requestOptions = {
        endPoint: `/dcas/models/${modelId}/dimensions/deleted`
    };
    return apiUtility.get(requestOptions);
}

export function createModel(options) {
    var requestOptions = {
        endPoint: `/dcas/models`,
        body: options
    };
    return apiUtility.post(requestOptions);
}

export function editModel(options) {
    var requestOptions = {
        endPoint: `/dcas/models/${options.modelId}`,
        body: options
    };
    return apiUtility.post(requestOptions);
}

export function deleteModel(modelId) {
    var requestOptions = {
        endPoint: `/dcas/models/${modelId}`
    };
    return apiUtility.del(requestOptions);
}