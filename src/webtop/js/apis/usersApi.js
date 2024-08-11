/**
 * Created by benyue.liu on 2016/4/22.
 */
import * as apiUtility from '../utilities/apiUtility';

export function listUsers() {
    var requestOptions = {
        endPoint: `/users`,
    };
    return apiUtility.get(requestOptions);
}

export function editUser(options) {
    var requestOptions = {
        endPoint: `/users/${options.userId}`,
        body: options,
    };
    return apiUtility.post(requestOptions);
}

export function addOneUser(options) {
    var requestOptions = {
        endPoint: `/users`,
        body: options,
    };
    return apiUtility.post(requestOptions);
}

export function delUser(id) {
    var requestOptions = {
        endPoint: `/users/${id}`,
    };
    return apiUtility.del(requestOptions);
}

export function editUserPwd(options) {
    var requestOptions = {
        endPoint: `/users/${options.userId}/resetPassword`,
        body: options,
    };
    return apiUtility.post(requestOptions);
}

export function setRolesOfUser(options) {
    var requestOptions = {
        endPoint: `/users/${options.userId}/roles`,
        body: options,
    };
    return apiUtility.put(requestOptions);
}

export function getUserSystemPermissions(userId) {}
