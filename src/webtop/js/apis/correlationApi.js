/**
 * Created by jianglei on 2016/4/27.
 */
import * as apiUtility from '../utilities/apiUtility';
if (__MOCK_API__) {
    var idSeed = 1024;
}
export function getCorrelationData(options) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {
                    correlationData: null,
                }
            });
        });
    }
    var requestOptions = {
        endPoint: `/correlationData`,
        body: options
    };
    return apiUtility.get(requestOptions);
}

export function getCorrelationMatrixData(options) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {
                    correlations: null,
                    metricSet: null
                }
            });
        });
    }
    var requestOptions = {
        endPoint: `/dcas/correlationMatrix`,
        body: options
    };
    return apiUtility.get(requestOptions);
}

export function getDualModelsDimensionCorrelationsData(options) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {
                    correlations: null,
                    metricSet1: null,
                    metricSet2: null
                }
            });
        });
    }
    var requestOptions = {
        endPoint: `/dcas/dualModelsDimensionCorrelations`,
        body: options
    };
    return apiUtility.get(requestOptions);
}

export function postDualModelsDimensionCorrelationsData(options) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {
                    correlations: null,
                    metricSet1: null,
                    metricSet2: null
                }
            });
        });
    }
    var requestOptions = {
        endPoint: `/dcas/dualModelsDimensionCorrelations`,
        body: options
    };
    return apiUtility.get(requestOptions);
}

export function listCycles(options) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {
                    cycles: []
                }
            });
        });
    }
    var requestOptions = {
        endPoint: `/dcas/cycles`,
        body: options
    };
    return apiUtility.get(requestOptions);
}
