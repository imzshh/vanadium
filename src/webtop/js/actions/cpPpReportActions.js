/**
 * Created by jianglei on 2016/3/30.
 */
import * as cPPpReportsApi from '../apis/cpPpReportApi';

export function listCpPpReportReqeuest(options) {
    return dispatch => {
        cPPpReportsApi.listcPPpReport(options).then(({response, body}) => {
            dispatch({
                type: 'listReportChartDataSuccess',
                reportChartData: body.commonChartDataList
            });
        }).catch(error => {
            dispatch({
                type: 'setError',
                error: error,
            });
        });
    };
}
