/**
 * Created by benyue.liu on 2016/10/11.
 */
import * as apiUtility from '../utilities/apiUtility';

if (__MOCK_API__) {
    var idSeed = 1024;
}


export function listPartPermissions(modelId) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {
                    partPermissions: []
                }
            });
        });
    }
    var requestOptions = {
        endPoint: `/dcas/models/${modelId}/permissions`
    };
    return apiUtility.get(requestOptions);
}

export function editPartPermissions(options) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {
                    partPermissions: []
                }
            });
        });
    }
    var requestOptions = {
        endPoint: `/dcas/models/${options.modelId}/permissions`,
        body: options
    };
    return apiUtility.post(requestOptions);
}

export function addPartPermissions(options) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {}
            });
        });
    }
    var requestOptions = {
        endPoint: `/dcas/modelPermissions`,
        body: options
    };
    return apiUtility.post(requestOptions);
}