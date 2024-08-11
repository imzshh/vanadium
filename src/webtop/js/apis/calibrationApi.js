/**
 * Created by Administrator on 2016-7-26.
 */
import * as apiUtility from '../utilities/apiUtility';

export function getCalibrationDetails(fixtureId) {
    var requestOptions = {
        endPoint: `/dcas/fixtures/${fixtureId}/calibrations`,
    };
    return apiUtility.get(requestOptions);
}

export function addCalibration(options) {
    var requestOptions = {
        endPoint: `/dcas/fixtureCalibrations`,
        body: options,
    };
    return apiUtility.post(requestOptions);
}

export function editCalibration(options) {
    var requestOptions = {
        endPoint: `/dcas/fixtureCalibrations/${options.fixtureCalibrationId}`,
        body: options,
    };
    return apiUtility.post(requestOptions);
}

export function deleteCalibration(fixtureCalibrationId) {
    var requestOptions = {
        endPoint: `/dcas/fixtureCalibrations/${fixtureCalibrationId}`,
    };
    return apiUtility.del(requestOptions);
}
