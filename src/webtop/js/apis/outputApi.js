/**
 * Created by jianglei on 2017/7/2.
 */
import * as apiUtility from '../utilities/apiUtility';

export function CreateTarget(options) {
    var requestOptions = {
        endPoint: `/admin/target/${tokenId}`
    };
    return apiUtility.post(requestOptions);
}

export function RemoveTarget(targetId) {
    var requestOptions = {
        endPoint: `/admin/target/${targetId}`
    };
    return apiUtility.del(requestOptions);
}

export function EnabledTarget(targetId) {
    var requestOptions = {
        endPoint: `/admin/target/${targetId}`
    };
    return apiUtility.put(requestOptions);
}

export function UpdateTarget(targetId, options) {
    var requestOptions = {
        endPoint: `/admin/target/${targetId}`
    };
    return apiUtility.put(requestOptions);
}

export function ListTargets() {
    var requestOptions = {
        endPoint: `/admin/targets`
    };
    return apiUtility.put(requestOptions);
}

export function CreateTask(options) {
    var requestOptions = {
        endPoint: `/admin/task`,
        body: options
    };
    return apiUtility.post(requestOptions);
}

export function UpdateTask(taskId, options) {
    var requestOptions = {
        endPoint: `/admin/task/${taskId}`,
        body: options
    };
    return apiUtility.put(requestOptions);
}

export function ListTasks(targetId) {
    var requestOptions = {
        endPoint: `/admin/tasks/${targetId}`
    };
    return apiUtility.get(requestOptions);
}

export function ListLogs(taskId) {
    var requestOptions = {
        endPoint: `/admin/logs/${taskId}`
    };
    return apiUtility.get(requestOptions);
}