/**
 * Created by benyue.liu on 2017/2/22.
 */
import * as apiUtility from '../utilities/apiUtility';

export function listNotifications(options) {
    var requestOptions = {
        endPoint: `/notifications`,
        body: options,
    };
    return apiUtility.get(requestOptions);
}

export function detailAlarmNotification(options) {
    var requestOptions = {
        endPoint: `/dcas/cycles/${options.cycleId}/alarmDetectionReports/${options.alarmRuleId}`,
    };
    return apiUtility.get(requestOptions);
}

export function setNotificationState(options) {
    var requestOptions = {
        endPoint: `/notifications/${options.notificationId}/state`,
        body: options,
    };
    return apiUtility.post(requestOptions);
}

export function getNotification(options) {
    var requestOptions = {
        endPoint: `/notifications/${options.notificationId}`,
        body: options,
    };
    return apiUtility.get(requestOptions);
}
