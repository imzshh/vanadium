/**
 * Created by jianglei on 2016/4/15.
 */
import * as apiUtility from '../utilities/apiUtility';

export function getQualificationRate(options) {
    var requestOptions = {
        endPoint: `/dcas/qualificationRateReport`,
        body: options,
    };
    return apiUtility.get(requestOptions);
}
