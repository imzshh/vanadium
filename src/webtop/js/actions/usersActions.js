/**
 * Created by benyue.liu on 2016/4/22.
 */
import * as permissionApi from '../apis/permissionApi';
import * as usersApi from '../apis/usersApi';

export function userListDataRequest(callback) {
    return (dispatch) => {
        usersApi
            .listUsers()
            .then(({ response, body }) => {
                dispatch({
                    type: 'listUsersSuccess',
                    users: body.users,
                });
                callback && callback(null, body.users);
            })
            .catch((error) => {
                dispatch({
                    type: 'setError',
                    error: error,
                });
                callback && callback(error);
            });
    };
}

export function getUserSystemPermissionsRequest(userId) {
    return (dispatch) => {
        permissionApi
            .getAppointUserPermissions(userId)
            .then(({ response, body }) => {
                dispatch({
                    type: 'getUserSystemPermissionsSuccess',
                    userId: userId,
                    permissions: body.permissions,
                });
            })
            .catch((error) => {
                dispatch({
                    type: 'setError',
                    error: error,
                });
            });
    };
}
