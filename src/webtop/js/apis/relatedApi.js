/**
 * Created by Administrator on 2016-7-27.
 */
import * as apiUtility from '../utilities/apiUtility';

export function getRelatedData(fixtureId) {
    var requestOptions = {
        endPoint: `/dcas/fixtures/${fixtureId}/relatedObjects`,
    };
    return apiUtility.get(requestOptions);
}

export function putRelatedPart({ fixtureId, partId }) {
    var requestOptions = {
        endPoint: `/dcas/fixtures/${fixtureId}/relatedObjects/parts/${partId}`,
    };
    return apiUtility.put(requestOptions);
}

export function deleteRelatedPart({ fixtureId, partId }) {
    var requestOptions = {
        endPoint: `/dcas/fixtures/${fixtureId}/relatedObjects/parts/${partId}`,
    };
    return apiUtility.del(requestOptions);
}

export function putRelatedDimension({ fixtureId, dimensionId }) {
    var requestOptions = {
        endPoint: `/dcas/fixtures/${fixtureId}/relatedObjects/dimensions/${dimensionId}`,
    };
    return apiUtility.put(requestOptions);
}

export function deleteRelatedDimension({ fixtureId, dimensionId }) {
    var requestOptions = {
        endPoint: `/dcas/fixtures/${fixtureId}/relatedObjects/dimensions/${dimensionId}`,
    };
    return apiUtility.del(requestOptions);
}
