/**
 * Created by Administrator on 2016-7-27.
 */
import * as apiUtility from '../utilities/apiUtility';

export function getAdjustmentDetails(fixtureId) {
    var requestOptions = {
        endPoint: `/dcas/fixtures/${fixtureId}/adjustments`,
    };
    return apiUtility.get(requestOptions);
}

export function addAdjustment(options) {
    var requestOptions = {
        endPoint: `/dcas/fixtureAdjustments`,
        body: options,
    };
    return apiUtility.post(requestOptions);
}

export function editAdjustment(options) {
    var requestOptions = {
        endPoint: `/dcas/fixtureAdjustments/${options.fixtureAdjustmentId}`,
        body: options,
    };
    return apiUtility.post(requestOptions);
}

export function deleteAdjustment(fixtureAdjustmentId) {
    var requestOptions = {
        endPoint: `/dcas/fixtureAdjustments/${fixtureAdjustmentId}`,
    };
    return apiUtility.del(requestOptions);
}
