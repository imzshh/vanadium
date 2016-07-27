/**
 * Created by Administrator on 2016-7-27.
 */
import * as apiUtility from '../utilities/apiUtility';
if (__MOCK_API__) {
    var idSeed = 1024;
}
export function getRelatedData(fixtureId) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {
                    parts: [],
                    dimensions: []
                }
            });
        });
    }
    var requestOptions = {
        endPoint: `/dcas/fixtures/${fixtureId}/relatedObjects`
    };
    return apiUtility.get(requestOptions);
}

export function putRelatedPart({fixtureId,partId}) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {}
            });
        });
    }
    var requestOptions = {
        endPoint: `/dcas/fixtures/${fixtureId}/relatedObjects/parts/${partId}`
    };
    return apiUtility.put(requestOptions);
}

export function deleteRelatedPart({fixtureId,partId}) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {}
            });
        });
    }
    var requestOptions = {
        endPoint: `/dcas/fixtures/${fixtureId}/relatedObjects/parts/${partId}`
    };
    return apiUtility.del(requestOptions);
}

export function putRelatedDimension({fixtureId,dimensionId}) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {}
            });
        });
    }
    var requestOptions = {
        endPoint: `/dcas/fixtures/${fixtureId}/relatedObjects/dimensions/${dimensionId}`
    };
    return apiUtility.put(requestOptions);
}

export function deleteRelatedDimension({fixtureId,dimensionId}) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {}
            });
        });
    }
    var requestOptions = {
        endPoint: `/dcas/fixtures/${fixtureId}/relatedObjects/dimensions/${dimensionId}`
    };
    return apiUtility.del(requestOptions);
}