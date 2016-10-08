/**
 * Created by benyue.liu on 2016/5/9.
 */
import * as apiUtility from '../utilities/apiUtility';

if (__MOCK_API__) {
    var idSeed = 1024;
}

export function listDimensions(options) {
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
        endPoint: `/dcas/dimensions`,
        body:options
    };
    return apiUtility.get(requestOptions);
}

export function editDimensions(options) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {
                    dimension: []
                }
            });
        });
    }
    var requestOptions = {
        endPoint: `/dcas/dimensions/${options.dimensionId}`,
        body:options
    };
    return apiUtility.post(requestOptions);
}

export function addDimensions(options) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {
                    dimension : []
                }
            });
        });
    }
    var requestOptions = {
        endPoint: `/dcas/dimensions`,
        body:options
    };
    return apiUtility.post(requestOptions);
}

export function deleteDimensions(dimensionId) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {}
            });
        });
    }
    var requestOptions = {
        endPoint: `/dcas/dimensions/${dimensionId}`
    };
    return apiUtility.del(requestOptions);
}

export function importDimensions(options) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {}
            });
        });
    }
    var requestOptions = {
        endPoint: `/dcas/dimensions/import`,
        body: options
    };
    return apiUtility.post(requestOptions);
}

export function recoverDimension(dimensionId) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {}
            });
        });
    }
    var requestOptions = {
        endPoint: `/dcas/dimensions/deleted/${dimensionId}`
    };
    return apiUtility.del(requestOptions);
}



