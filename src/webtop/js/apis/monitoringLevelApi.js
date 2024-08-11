/**
 * Created by benyue.liu on 2016/5/23.
 */
import * as apiUtility from '../utilities/apiUtility';

export function listMonitoringLevels() {
    var requestOptions = {
        endPoint: `/dcas/monitoringLevels`,
    };
    return apiUtility.get(requestOptions);
}

export function addMonitoringLevel(options) {
    var requestOptions = {
        endPoint: `/dcas/monitoringLevels`,
        body: options,
    };
    return apiUtility.post(requestOptions);
}

export function editMonitoringLevel(options) {
    var requestOptions = {
        endPoint: `/dcas/monitoringLevels/${options.monitoringLevelId}`,
        body: options,
    };
    return apiUtility.post(requestOptions);
}

export function deleteMonitoringLevel(monitoringLevelId) {
    var requestOptions = {
        endPoint: `/dcas/monitoringLevels/${monitoringLevelId}`,
    };
    return apiUtility.del(requestOptions);
}
