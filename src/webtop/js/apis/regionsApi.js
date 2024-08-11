/**
 * Created by benyue.liu on 2016/5/9.
 */
import * as apiUtility from '../utilities/apiUtility';

export function listRegions(partId) {
    var requestOptions = {
        endPoint: `/dcas/regions`,
        body: partId,
    };
    return apiUtility.get(requestOptions);
}

export function editRegion(options) {
    var requestOptions = {
        endPoint: `/dcas/regions/${options.regionId}`,
        body: options,
    };
    return apiUtility.post(requestOptions);
}

export function addRegion(options) {
    var requestOptions = {
        endPoint: `/dcas/regions`,
        body: options,
    };
    return apiUtility.post(requestOptions);
}

export function deleteRegion(regionId) {
    var requestOptions = {
        endPoint: `/dcas/regions/${regionId}`,
    };
    return apiUtility.del(requestOptions);
}
