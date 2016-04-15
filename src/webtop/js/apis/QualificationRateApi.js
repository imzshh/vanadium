/**
 * Created by jianglei on 2016/4/15.
 */
import * as apiUtility from '../utilities/apiUtility';

if (__MOCK_API__) {
    var idSeed = 1024;
}

export function getQualificationRate(options) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {
                    qualificationRateReportBySample: [],
                    qualificationRateReportByRegion: [],
                    qualificationRateReportByPeriod: [],
                    attachedStatisticsReport: [],
                    errorMessage: null,
                }
            });
        });
    }
    var requestOptions = {
        endPoint: `/dcas/qualificationRateReport`,
        body: options,
    };
    return apiUtility.get(requestOptions);
}
