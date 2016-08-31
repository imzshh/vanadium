/**
 * Created by Administrator on 2016-7-20.
 */
import * as apiUtility from '../utilities/apiUtility';
if (__MOCK_API__) {
    var idSeed = 1024;
}
export function listPointsChart(options) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {
                    reports: []
                }
            });
        });
    }
    var requestOptions = {
        endPoint: `/reports`,
        body: options
    };
    return apiUtility.get(requestOptions);
}

export function addReports(options) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {}
            });
        });
    }
    var requestOptions = {
        endPoint: `/reports`,
        body: options
    };
    return apiUtility.post(requestOptions);
}

export function editReports(options) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {}
            });
        });
    }
    var requestOptions = {
        endPoint: `/reports/${options.report.id}`,
        body: options
    };
    return apiUtility.post(requestOptions);
}

export function getReport(reportId) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {}
            });
        });
    }
    var requestOptions = {
        endPoint: `/reports/${reportId}`
    };
    return apiUtility.get(requestOptions);
}

export function getMetricSet(options) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {
                    metricSet: null
                }
            });
        });
    }
    var requestOptions = {
        endPoint: `/dcas/metricSet`,
        body: options
    };
    return apiUtility.get(requestOptions);
}

export function listSettingsApp() {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {}
            });
        });
    }
    var requestOptions = {
        endPoint: `/settings/application`
    };
    return apiUtility.get(requestOptions);
}