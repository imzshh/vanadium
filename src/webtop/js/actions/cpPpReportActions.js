/**
 * Created by jianglei on 2016/3/30.
 */
import * as cPPpReportsApi from '../apis/cpPpReportApi';

export function listCpPpReportReqeuest(options) {
    return dispatch => {
        cPPpReportsApi.listcPPpReport(options).then(({response, body}) => {
            const err = body.error;
            if (err) {
                dispatch({
                    type: 'setErrorMessage',
                    error: body.error,
                });
                return;
            }
            dispatch({
                type: 'listReportChartDataSuccess',
                reportChartData: body.commonChartDataList
            });
        });
    };
}
