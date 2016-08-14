/**
 * Created by benyue.liu on 2016/5/9.
 */
import * as monitoringManagementApi from "../apis/monitoringManagementApi";

export function monitoringManagementsListRequest(options){
    return dispatch => {
        monitoringManagementApi.listMonitorings(options).then(({response, body}) => {
                const err = body.error;
                if (err) {
                    dispatch({
                        type: 'setErrorMessage',
                        error: body.error
                    });
                    return;
                }
                dispatch({
                    type: 'monitoringManagementsListReqSuccess',
                    monitoringsList: body.dimensions
                });
            }
        );
    }
}