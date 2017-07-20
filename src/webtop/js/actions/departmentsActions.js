/**
 * Created by benyue.liu on 2016/4/29.
 */
import * as departmentsApi from "../apis/departmentsApi";

export function departmentsListRequest(callback){
    return dispatch => {
        departmentsApi.listDepartments().then(({response, body}) => {
                const err = body.error;
                if (err) {
                    dispatch({
                        type: 'setErrorMessage',
                        error: body.error
                    });
                    callback && callback(err);
                    return;
                }
                dispatch({
                    type: 'departmentsListReqSuccess',
                    departmentsList: body.departments
                });
                callback && callback(null,body.departments);
            }
        );
    }
}