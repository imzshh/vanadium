/**
 * Created by benyue.liu on 2016/5/9.
 */
import * as apiUtility from '../utilities/apiUtility';

export function listDimensions(options) {
    var requestOptions = {
        endPoint: `/dcas/dimensions`,
        body:options
    };
    return apiUtility.get(requestOptions);
}

export function editDimensions(options) {
    var requestOptions = {
        endPoint: `/dcas/dimensions/${options.dimensionId}`,
        body:options
    };
    return apiUtility.post(requestOptions);
}

export function addDimensions(options) {
    var requestOptions = {
        endPoint: `/dcas/dimensions`,
        body:options
    };
    return apiUtility.post(requestOptions);
}

export function deleteDimensions(dimensionId) {
    var requestOptions = {
        endPoint: `/dcas/dimensions/${dimensionId}`
    };
    return apiUtility.del(requestOptions);
}

export function importDimensions(options) {
    var requestOptions = {
        endPoint: `/dcas/dimensions/import`,
        body: options
    };
    return apiUtility.post(requestOptions);
}

export function recoverDimension(dimensionId) {
    var requestOptions = {
        endPoint: `/dcas/dimensions/deleted/${dimensionId}`
    };
    return apiUtility.del(requestOptions);
}



