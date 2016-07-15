/**
 * Created by Administrator on 2016/6/12 0012.
 */
import * as apiUtility from '../utilities/apiUtility';

if (__MOCK_API__) {
    var idSeed = 1024;
}

export function listAlarmEvents(options) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {
                    alarmEvents : [],
                    totalCount: null,
                    pageNum: null,
                    pageSize: null
                }
            });
        });
    }
    var requestOptions = {
        endPoint: `/dcas/models/${options.modelId}/alarmEvents`,
        body: options
    };
    return apiUtility.get(requestOptions);
}

export function listAlarmRules(modelId) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {
                    alarmRules: []
                }
            });
        });
    }
    var requestOptions = {
        endPoint: `/dcas/models/${modelId}/alarmRules`
    };
    return apiUtility.get(requestOptions);
}

export function detailsAlarmRule(alarmRuleId) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {
                    alarmRule: []
                }
            });
        });
    }
    var requestOptions = {
        endPoint: `/dcas/alarmRules/${alarmRuleId}`
    };
    return apiUtility.get(requestOptions);
}

export function deleteAlarmRule(alarmRuleId) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {}
            });
        });
    }
    var requestOptions = {
        endPoint: `/dcas/alarmRules/${alarmRuleId}`
    };
    return apiUtility.del(requestOptions);
}

export function saveAlarmSetting(options) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {}
            });
        });
    }
    var requestOptions = {
        endPoint: `/dcas/alarmRules`,
        body: options
    };
    return apiUtility.post(requestOptions);
}

