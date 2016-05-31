/**
 * Created by benyue.liu on 2016/5/9.
 */
import * as apiUtility from '../utilities/apiUtility';

if (__MOCK_API__) {
    var idSeed = 1024;
}

export function listDevices(pointId) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {
                    devices :[]
                }
            });
        });
    }
    var requestOptions = {
        endPoint: `/points/${pointId}/relatedDevices`
    };
    return apiUtility.get(requestOptions);
}

export function addDevice(options) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {}
            });
        });
    }
    var requestOptions = {
        endPoint: `/points/${options.pointId}/relatedDevices`,
        body:options
    };
    return apiUtility.post(requestOptions);
}

export function deleteDevice(options) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {}
            });
        });
    }
    var requestOptions = {
        endPoint: `/points/${options.pointId}/relatedDevices/${options.deviceId}`
    };
    return apiUtility.del(requestOptions);
}