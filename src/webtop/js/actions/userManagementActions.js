/**
 * Created by benyue.liu on 2016/4/22.
 */
import * as permissionApi from "../apis/permissionApi";
import * as userManagementApi from "../apis/userManagementApi";

export function userListDataRequest(){
    return dispatch => {
        userManagementApi.listUsers().then(({response, body}) => {
            dispatch({
                type: 'listUsersSuccess',
                users: body.users
            });
        }).catch(error => {
            dispatch({
                type: 'setError',
                error: error,
            });
        });
    };
}


export function getUserSystemPermissionsRequest(userId) {
    return dispatch => {
        permissionApi.getAppointUserPermissions(userId).then(({response, body}) => {
            dispatch({
                type: 'getUserSystemPermissionsSuccess',
                userId: userId,
                permissions: body.permissions
            });
        }).catch(error => {
            dispatch({
                type: 'setError',
                error: error,
            });
        });
    };
}