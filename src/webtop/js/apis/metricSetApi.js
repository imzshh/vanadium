import * as apiUtility from '../utilities/apiUtility';

export function getMetricSet(options) {
    var requestOptions = {
        endPoint: `/dcas/metricSet`,
        body: options,
    };
    return apiUtility.post(requestOptions);
}

export function getDimensionMetricSet(options) {
    var requestOptions = {
        endPoint: `/dcas/dimensionMetricSet`,
        body: options,
    };
    return apiUtility.post(requestOptions);
}

export function abandonDimension(options) {
    var requestOptions = {
        endPoint: `/dcas/cycles/${options.cycleId}/metrics/${options.dimensionId}/flag`,
        body: options,
    };
    return apiUtility.post(requestOptions);
}
