/**
 * Created by jianglei on 2016/4/27.
 */
import * as apiUtility from '../utilities/apiUtility';

export function getCorrelationData(options) {
    var requestOptions = {
        endPoint: `/dcas/correlationArrangements`,
        body: options,
    };
    return apiUtility.post(requestOptions);
}

export function getCorrelationMatrixData(options) {
    var requestOptions = {
        endPoint: `/dcas/correlationMatrix`,
        body: options,
    };
    return apiUtility.post(requestOptions);
}

export function postDualModelsDimensionCorrelationsData(options) {
    var requestOptions = {
        endPoint: `/dcas/dualModelsDimensionCorrelations`,
        body: options,
    };
    return apiUtility.post(requestOptions);
}
