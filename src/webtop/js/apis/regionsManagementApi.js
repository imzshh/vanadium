/**
 * Created by benyue.liu on 2016/5/9.
 */
import * as apiUtility from '../utilities/apiUtility';

if (__MOCK_API__) {
    var idSeed = 1024;
}

export function listRegions(partId) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {
                    regions:[]
                }
            });
        });
    }
    var requestOptions = {
        endPoint: `/regions`,
        body:partId
    };
    return apiUtility.get(requestOptions);
}

export function editRegion(regionId,options) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {
                    region:[]
                }
            });
        });
    }
    var requestOptions = {
        endPoint: `/regions/${regionId}`,
        body:options
    };
    return apiUtility.post(requestOptions);
}

export function addRegion(options) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {
                    region:[]
                }
            });
        });
    }
    var requestOptions = {
        endPoint: `/regions`,
        body:options
    };
    return apiUtility.post(requestOptions);
}

export function deleteRegion(regionId) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {}
            });
        });
    }
    var requestOptions = {
        endPoint: `/regions/${regionId}`
    };
    return apiUtility.del(requestOptions);
}