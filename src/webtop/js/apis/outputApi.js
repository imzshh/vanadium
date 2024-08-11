/**
 * Created by jianglei on 2017/7/2.
 */
import * as apiUtility from '../utilities/apiUtility';

export function CreateTarget(options) {
    var requestOptions = {
        endPoint: `/admin/target`,
        body: options,
    };
    return apiUtility.post(requestOptions);
}

export function RemoveTarget(targetId) {
    var requestOptions = {
        endPoint: `/admin/target?id=${targetId}`,
    };
    return apiUtility.del(requestOptions);
}

export function EnabledTarget(targetId) {
    var requestOptions = {
        endPoint: `/admin/target/enable/${targetId}`,
    };
    return apiUtility.put(requestOptions);
}

export function GetTarget(targetId) {
    var requestOptions = {
        endPoint: `/admin/target?id=${targetId}`,
    };
    return apiUtility.get(requestOptions);
}

export function UpdateTarget(targetId, options) {
    var requestOptions = {
        endPoint: `/admin/target/${targetId}`,
        body: options,
    };
    return apiUtility.put(requestOptions);
}

export function ListTargets() {
    var requestOptions = {
        endPoint: `/admin/targets`,
    };
    return apiUtility.get(requestOptions);
}

export function CreateTask(options) {
    var requestOptions = {
        endPoint: `/admin/task`,
        body: options,
    };
    return apiUtility.post(requestOptions);
}

export function UpdateTask(taskId, options) {
    var requestOptions = {
        endPoint: `/admin/task/${taskId}`,
        body: options,
    };
    return apiUtility.put(requestOptions);
}

export function ListTasks(options) {
    var requestOptions = {
        endPoint: `/admin/tasks`,
        body: options,
    };
    return apiUtility.get(requestOptions);
}

export function ListLogs(taskId) {
    var requestOptions = {
        endPoint: `/admin/logs?taskId=${taskId}`,
    };
    return apiUtility.get(requestOptions);
}

export function TaskStart(taskId) {
    var requestOptions = {
        endPoint: `/admin/Task?taskId=${taskId}`,
    };
    return apiUtility.get(requestOptions);
}
