/**
 * Created by benyue.liu on 2016/5/9.
 */
import * as apiUtility from '../utilities/apiUtility';

export function listDevices(pointId) {
    var requestOptions = {
        endPoint: `/points/${pointId}/relatedDevices`,
    };
    return apiUtility.get(requestOptions);
}

export function addDevice(options) {
    var requestOptions = {
        endPoint: `/points/${options.pointId}/relatedDevices`,
        body: options,
    };
    return apiUtility.post(requestOptions);
}

export function deleteDevice(options) {
    var requestOptions = {
        endPoint: `/points/${options.pointId}/relatedDevices/${options.deviceId}`,
    };
    return apiUtility.del(requestOptions);
}
