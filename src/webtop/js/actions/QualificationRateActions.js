/**
 * Created by jianglei on 2016/4/15.
 */
import * as qualificationRateApi from '../apis/qualificationRateApi';
export function getQualificationRateRequest(options) {
    return dispatch => {
        qualificationRateApi.getQualificationRate(options).then(({response, body}) => {
            const err = body.error;
            if (err) {
                dispatch({
                    type: 'setErrorMessage',
                    error: body.error,
                });
                return;
            }
            dispatch({
                type: 'getQualificationRate',
                qualificationRate: [body.qualificationRateReportBySample, body.qualificationRateReportByRegion, body.qualificationRateReportByPeriod, body.attachedStatisticsReport, body.errorMessage],
            });
        });
    };
}
