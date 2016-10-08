/**
 * Created by benyue.liu on 2016/5/23.
 */
import * as apiUtility from '../utilities/apiUtility';

if (__MOCK_API__) {
    var idSeed = 1024;
}

export function listMonitoringLevels() {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {
                    monitoringLevels: []
                }
            });
        });
    }
    var requestOptions = {
        endPoint: `/dcas/monitoringLevels`
    };
    return apiUtility.get(requestOptions);
}

export function addMonitoringLevel(options) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {
                    monitoringLevel: []
                }
            });
        });
    }
    var requestOptions = {
        endPoint: `/dcas/monitoringLevels`,
        body:options
    };
    return apiUtility.post(requestOptions);
}

export function editMonitoringLevel(options) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {
                    monitoringLevel: []
                }
            });
        });
    }
    var requestOptions = {
        endPoint: `/dcas/monitoringLevels/${options.monitoringLevelId}`,
        body:options
    };
    return apiUtility.post(requestOptions);
}

export function deleteMonitoringLevel(monitoringLevelId) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {}
            });
        });
    }
    var requestOptions = {
        endPoint: `/dcas/monitoringLevels/${monitoringLevelId}`
    };
    return apiUtility.del(requestOptions);
}