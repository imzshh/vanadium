import * as apiUtility from '../utilities/apiUtility';

export function createReportGroup(options) {
    var requestOptions = {
        endPoint: `/projects/${options.projectId}/reportGroups`,
        body: options,
    };
    return apiUtility.post(requestOptions);
}

export function updateReportGroup(options) {
    var requestOptions = {
        endPoint: `/projects/${options.projectId}/reportGroups/${options.groupId}`,
        body: options,
    };
    return apiUtility.post(requestOptions);
}

export function deleteReportGroup(options) {
    var requestOptions = {
        endPoint: `/projects/${options.projectId}/reportGroups/${options.groupId}`,
    };
    return apiUtility.del(requestOptions);
}

export function createReportInGroup(options) {
    var requestOptions = {
        endPoint: `/projects/${options.projectId}/reportGroups/${options.groupId}/reports/${options.reportId}`,
        body: options,
    };
    return apiUtility.post(requestOptions);
}

export function deleteReportInGroup(options) {
    var requestOptions = {
        endPoint: `/projects/${options.projectId}/reportGroups/${options.groupId}/reports/${options.reportId}`,
    };
    return apiUtility.del(requestOptions);
}
