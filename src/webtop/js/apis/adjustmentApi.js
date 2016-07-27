/**
 * Created by Administrator on 2016-7-27.
 */
import * as apiUtility from '../utilities/apiUtility';
if (__MOCK_API__) {
    var idSeed = 1024;
}
export function getAdjustmentDetails(fixtureId) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {
                    calibrations: []
                }
            });
        });
    }
    var requestOptions = {
        endPoint: `/dcas/fixtures/${fixtureId}/adjustments`
    };
    return apiUtility.get(requestOptions);
}

export function addAdjustment(options) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {}
            });
        });
    }
    var requestOptions = {
        endPoint: `/dcas/fixtureAdjustments`,
        body: options
    };
    return apiUtility.post(requestOptions);
}

export function editAdjustment(options) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {}
            });
        });
    }
    var requestOptions = {
        endPoint: `/dcas/fixtureAdjustments/${options.fixtureAdjustmentId}`,
        body: options
    };
    return apiUtility.post(requestOptions);
}

export function deleteAdjustment(fixtureAdjustmentId) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {}
            });
        });
    }
    var requestOptions = {
        endPoint: `/dcas/fixtureAdjustments/${fixtureAdjustmentId}`
    };
    return apiUtility.del(requestOptions);
}