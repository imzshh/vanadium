/**
 * Created by benyue.liu on 2016/5/9.
 */
import * as apiUtility from '../utilities/apiUtility';

export function listDimensions(options) {
    var requestOptions = {
        endPoint: `/dcas/dimensions`,
        body: options,
    };
    return apiUtility.get(requestOptions);
}

export function detailsDimension(dimensionId) {
    var requestOptions = {
        endPoint: `/dcas/dimensions/${dimensionId}`,
    };
    return apiUtility.get(requestOptions);
}

export function editDimensions(options) {
    var requestOptions = {
        endPoint: `/dcas/dimensions/${options.dimensionId}`,
        body: options,
    };
    return apiUtility.post(requestOptions);
}

export function addDimensions(options) {
    var requestOptions = {
        endPoint: `/dcas/dimensions`,
        body: options,
    };
    return apiUtility.post(requestOptions);
}

export function deleteDimensions(dimensionIds, permanently) {
    var requestOptions = {
        endPoint: `/dcas/dimensions/deleted`,
        body: {
            dimensionIds: dimensionIds,
            permanently: !!permanently,
        },
    };
    return apiUtility.post(requestOptions);
}

export function importDimensions(options) {
    var requestOptions = {
        endPoint: `/dcas/dimensions/import`,
        body: options,
    };
    return apiUtility.post(requestOptions);
}

export function recoverDimension(options) {
    var requestOptions = {
        endPoint: `/dcas/dimensions/deleted/${options.dimensionId}`,
        body: options,
    };
    return apiUtility.del(requestOptions);
}

export function listFixtures(dimensionId) {
    var requestOptions = {
        endPoint: `/dimensions/${dimensionId}/relatedFixtures`,
    };
    return apiUtility.get(requestOptions);
}

export function addFixture(options) {
    var requestOptions = {
        endPoint: `/dimensions/${options.dimensionId}/relatedFixtures`,
        body: options,
    };
    return apiUtility.post(requestOptions);
}

export function deleteFixture(options) {
    var requestOptions = {
        endPoint: `/dimensions/${options.dimensionId}/relatedFixtures/${options.fixtureId}`,
    };
    return apiUtility.del(requestOptions);
}
