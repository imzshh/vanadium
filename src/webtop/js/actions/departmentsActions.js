/**
 * Created by benyue.liu on 2016/4/29.
 */
import * as departmentsApi from "../apis/departmentsApi";

export function departmentsListRequest(){
    return dispatch => {
        departmentsApi.getdepartmentsList().then(({response, body}) => {
                const err = body.error;
                if (err) {
                    dispatch({
                        type: 'setErrorMessage',
                        error: body.error
                    });
                    return;
                }
                dispatch({
                    type: 'departmentsListReqSuccess',
                    departmentsList: body.departments
                });
            }
        );
    }
}