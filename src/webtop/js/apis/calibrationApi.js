/**
 * Created by Administrator on 2016-7-26.
 */
import * as apiUtility from '../utilities/apiUtility';
if (__MOCK_API__) {
    var idSeed = 1024;
}
export function getCalibrationDetails(fixtureId) {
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
        endPoint: `/dcas/fixtures/${fixtureId}/calibrations`
    };
    return apiUtility.get(requestOptions);
}

export function addCalibration(options) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {}
            });
        });
    }
    var requestOptions = {
        endPoint: `/dcas/fixtureCalibrations`,
        body: options
    };
    return apiUtility.post(requestOptions);
}

export function editCalibration(options) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {}
            });
        });
    }
    var requestOptions = {
        endPoint: `/dcas/fixtureCalibrations/${options.fixtureCalibrationId}`,
        body: options
    };
    return apiUtility.post(requestOptions);
}

export function deleteCalibration(fixtureCalibrationId) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {}
            });
        });
    }
    var requestOptions = {
        endPoint: `/dcas/fixtureCalibrations/${fixtureCalibrationId}`
    };
    return apiUtility.del(requestOptions);
}