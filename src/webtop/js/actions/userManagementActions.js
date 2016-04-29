/**
 * Created by benyue.liu on 2016/4/22.
 */
import * as userManagementApi from "../apis/userManagementApi";

export function userListDataRequest(){
    return dispatch => {
        userManagementApi.getUserListData().then(({response, body}) => {
                const err = body.error;
                if (err) {
                    dispatch({
                        type: 'setErrorMessage',
                        error: body.error
                    });
                    return;
                }
                dispatch({
                    type: 'userListDataReqSuccess',
                    userListData: body.users
                });
            }
        );
    }
}

