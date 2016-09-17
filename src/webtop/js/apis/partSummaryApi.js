import * as apiUtility from '../utilities/apiUtility';

if (__MOCK_API__) {
    var idSeed = 1024;
}

export function getPartSummary(reportId) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {
                    reports: [],
                }
            });
        });
    }
    var requestOptions = {
        endPoint: `/reports/${reportId}`
    };
    return apiUtility.get(requestOptions);
}

export function addPartSummary(options) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {
                    reports: [],
                }
            });
        });
    }
    var requestOptions = {
        endPoint: `/reports`,
        body: options
    };
    return apiUtility.post(requestOptions);
}

export function editPartSummary(options) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {
                    reports: [],
                }
            });
        });
    }
    var requestOptions = {
        endPoint: `/reports/${options.reportId}`,
        body: options
    };
    return apiUtility.post(requestOptions);
}

export function viewStatisticData(options) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {
                    summaryStatistic: []
                }
            });
        });
    }
    var requestOptions = {
        endPoint: `/dcas/parts/${options.targetId}/summary`,
        body: options
    };
    return apiUtility.get(requestOptions);
}



