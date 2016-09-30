import * as apiUtility from '../utilities/apiUtility';
import * as jsonUtility from '../utilities/jsonUtility.js';
import * as typeUtility from '../utilities/typeUtility.js';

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

    if (!typeUtility.isString(options.report.detail)) {
        options.report.detail = jsonUtility.stringify(options.report.detail);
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

    if (!typeUtility.isString(options.report.detail)) {
        options.report.detail = jsonUtility.stringify(options.report.detail);
    }

    var reportId = options.reportId;
    var requestOptions = {
        endPoint: `/reports/${reportId}`,
        body: options,
    };
    return apiUtility.post(requestOptions).then(response => {
        return response;
    });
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
    return apiUtility.get(requestOptions).then(response => {
        var body = response.body;
        if (body.report && typeUtility.isString(body.report.detail)) {
            body.report.detail = jsonUtility.parse(body.report.detail);
        }
        return response;
    });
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
