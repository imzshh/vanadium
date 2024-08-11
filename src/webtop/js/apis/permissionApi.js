/**
 * Created by benyue.liu on 2016/4/27.
 */
import * as apiUtility from '../utilities/apiUtility';

export function getAppointUserPermissions(userId) {
    var requestOptions = {
        endPoint: `/users/${userId}/systemPermissions`,
    };
    return apiUtility.get(requestOptions);
}

export function editAppointUserPermissionsSubmit(options) {
    var requestOptions = {
        endPoint: `/users/${options.userId}/systemPermissions`,
        body: options,
    };
    return apiUtility.post(requestOptions);
}

export function setAppointPartPermissions(options) {
    var requestOptions = {
        endPoint: `/partPermissions`,
        body: options,
    };
    return apiUtility.post(requestOptions);
}
