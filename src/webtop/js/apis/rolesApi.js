import * as apiUtility from '../utilities/apiUtility';

export function listRoles() {
    var requestOptions = {
        endPoint: `/roles`,
    };
    return apiUtility.get(requestOptions);
}

export function createRole(options) {
    var requestOptions = {
        endPoint: `/roles`,
        body: options,
    };
    return apiUtility.post(requestOptions);
}

export function updateRole(options) {
    var requestOptions = {
        endPoint: `/roles/${options.roleId}`,
        body: options,
    };
    return apiUtility.post(requestOptions);
}

export function deleteRole(roleId) {
    var requestOptions = {
        endPoint: `/roles/${roleId}`,
    };
    return apiUtility.del(requestOptions);
}

export function listUsersInRole(roleId) {
    var requestOptions = {
        endPoint: `/roles/${roleId}/users`,
    };
    return apiUtility.get(requestOptions);
}

export function addUsersInRole(options) {
    var requestOptions = {
        endPoint: `/roles/${options.roleId}/users`,
        body: options,
    };
    return apiUtility.post(requestOptions);
}

export function deleteUserInRole(options) {
    var requestOptions = {
        endPoint: `/roles/${options.roleId}/users/${options.userId}`,
    };
    return apiUtility.del(requestOptions);
}

export function loadRolePermission(roleId) {
    var requestOptions = {
        endPoint: `/roles/${roleId}/assignments`,
    };
    return apiUtility.get(requestOptions);
}

export function updateRolePermission(options) {
    var requestOptions = {
        endPoint: `/roles/${options.roleId}/assignments`,
        body: options,
    };
    return apiUtility.post(requestOptions);
}
