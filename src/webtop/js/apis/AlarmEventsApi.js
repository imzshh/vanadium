/**
 * Created by Administrator on 2016/6/12 0012.
 */
import * as apiUtility from '../utilities/apiUtility';
import * as jsonUtility from '../utilities/jsonUtility.js';
import * as typeUtility from '../utilities/typeUtility.js';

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
    return apiUtility.get(requestOptions).then(response => {
        let body = response.body.alarmRule;
        if (body.detail && typeUtility.isString(body.detail)) {
            body.detail = jsonUtility.parse(body.detail);
        }
        if(body.conditions){
            body.conditions.forEach(condition =>{
            if (condition.detail && typeUtility.isString(condition.detail)) {
                condition.detail = jsonUtility.parse(condition.detail);
                }
            });    
        }
        return response;
    });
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
    };
    if (!typeUtility.isString(options.alarmRule.detail)) {
            options.alarmRule.detail = jsonUtility.stringify(options.alarmRule.detail);
        }
    if (options.alarmRule.conditions) {
            options.alarmRule.conditions.forEach(condition =>{
            if (condition.detail && !typeUtility.isString(condition.detail)) {
                    condition.detail = jsonUtility.stringify(condition.detail);
                }
            });
        }

    var requestOptions = {
        endPoint: `/dcas/alarmRules`,
        body: options
    };
    return apiUtility.post(requestOptions);
}

export function updateAlarmSetting(options,alarmRuleId) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {}
            });
        });
    };
    if (!typeUtility.isString(options.alarmRule.detail)) {
            options.alarmRule.detail = jsonUtility.stringify(options.alarmRule.detail);
        }
    if (options.alarmRule.conditions) {
            options.alarmRule.conditions.forEach(condition =>{
            if (condition.detail && !typeUtility.isString(condition.detail)) {
                    condition.detail = jsonUtility.stringify(condition.detail);
                }
            });
        }

    var requestOptions = {
        endPoint: `/dcas/alarmRules/${alarmRuleId}`,
        body: options
    };
    return apiUtility.post(requestOptions);
}
