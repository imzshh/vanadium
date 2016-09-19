import * as apiUtility from '../utilities/apiUtility';

if (__MOCK_API__) {
    var idSeed = 1024;
}

export function listReports(options) {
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
        body: options,
    };
    return apiUtility.get(requestOptions);
}

export function createReport(options) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {
                    options,
                }
            });
        });
    }
    var requestOptions = {
        endPoint: `/reports`,
        body: options,
    };
    return apiUtility.post(requestOptions);
}

export function updateReport(options) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {
                    options,
                }
            });
        });
    }

    var reportId = options.report.id;
    var requestOptions = {
        endPoint: `/reports/${reportId}`,
        body: options,
    };
    return apiUtility.post(requestOptions);
}

export function getReportById(reportId) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {
                    options,
                }
            });
        });
    }

    var requestOptions = {
        endPoint: `/reports/${reportId}`,
    };
    return apiUtility.get(requestOptions);
}

export function deleteReportById(reportId) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {}
            });
        });
    }

    var requestOptions = {
        endPoint: `/reports/${reportId}`,
    };
    return apiUtility.del(requestOptions);
}
