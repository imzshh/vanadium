import * as apiUtility from '../utilities/apiUtility';

export function getMetricSet(options) {
    var requestOptions = {
        endPoint: `/dcas/metricSet`,
        body: options
    };
    return apiUtility.post(requestOptions);
}