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

export function listDimensionsReportsRequest(options){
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
                    type: 'dimensionsReportsListReqSuccess',
                    dimensionsReports: body.reports
                });
            }
        );
    }
}

export function listStationsReportsRequest(options){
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
                    type: 'stationsReportsListReqSuccess',
                    stationsReports: body.reports
                });
            }
        );
    }
}

export function listSummaryReportsRequest(options){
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
                    type: 'summaryReportsListReqSuccess',
                    summaryReports: body.reports
                });
            }
        );
    }
}

export function listReportsTemplateRequest(){
    const options = {
        targetType: 'report',
        category: 'ReportsTemplate'
    };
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
                    type: 'listReportsTemplateRequestSuccess',
                    reportsTemplate: body.reports
                });
            }
        );
    }
}