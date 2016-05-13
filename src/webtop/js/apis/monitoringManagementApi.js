/**
 * Created by benyue.liu on 2016/5/9.
 */
import * as apiUtility from '../utilities/apiUtility';

if (__MOCK_API__) {
    var idSeed = 1024;
}

export function listMonitorings(options) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {
                    features: []
                }
            });
        });
    }
    var requestOptions = {
        endPoint: `/features`,
        body:options
    };
    return apiUtility.get(requestOptions);
}

export function editMonitoring(featureId,options) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {
                    feature: []
                }
            });
        });
    }
    var requestOptions = {
        endPoint: `/features/${featureId}`,
        body:options
    };
    return apiUtility.post(requestOptions);
}

export function addMonitoring(options) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {
                    feature : []
                }
            });
        });
    }
    var requestOptions = {
        endPoint: `/features`,
        body:options
    };
    return apiUtility.post(requestOptions);
}

export function deleteMonitoring(featureId) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {}
            });
        });
    }
    var requestOptions = {
        endPoint: `/features/${featureId}`
    };
    return apiUtility.del(requestOptions);
}



