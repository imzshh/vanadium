/**
 * Created by Administrator on 2016/6/12 0012.
 */
import * as apiUtility from '../utilities/apiUtility';
import * as jsonUtility from '../utilities/jsonUtility.js';
import * as typeUtility from '../utilities/typeUtility.js';

export function listAlarmEvents(options) {
    var requestOptions = {
        endPoint: `/dcas/models/${options.modelId}/alarmEvents`,
        body: options
    };
    return apiUtility.get(requestOptions);
}

export function listAlarmRules(modelId) {
    var requestOptions = {
        endPoint: `/dcas/models/${modelId}/alarmRules`
    };
    return apiUtility.get(requestOptions);
}

export function detailsAlarmRule(alarmRuleId) {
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
    var requestOptions = {
        endPoint: `/dcas/alarmRules/${alarmRuleId}`
    };
    return apiUtility.del(requestOptions);
}

export function saveAlarmSetting(options) {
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
