/**
 * Created by benyue.liu on 2016/9/13.
 */
import * as reportApi from "../apis/reportApi";

export function reportsListRequest(options){
    return dispatch => {
        reportApi.listReports(options).then(({response, body}) => {
                const err = body.error;
                if (err) {
                    dispatch({
                        type: 'setErrorMessage',
                        error: body.error
                    });
                    return;
                }
                dispatch({
                    type: 'reportsListReqSuccess',
                    reports: body.reports
                });
            }
        );
    }
}