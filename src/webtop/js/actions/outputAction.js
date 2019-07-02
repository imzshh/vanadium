/**
 * Created by jianglei on 2019/7/2.
 */
import * as outputApi from "../apis/outputApi";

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