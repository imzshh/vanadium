/*
 * @Author: yanhengfu yanhengfu@jimengio.com
 * @Date: 2023-11-15 17:49:31
 * @LastEditors: yanhengfu yanhengfu@jimengio.com
 * @LastEditTime: 2023-11-21 15:05:33
 * @FilePath: \vanadium\src\webtop\js\apis\reportApi.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import * as apiUtility from '../utilities/apiUtility';
import * as jsonUtility from '../utilities/jsonUtility.js';
import * as typeUtility from '../utilities/typeUtility.js';

export function listReports(options) {
    var requestOptions = {
        endPoint: `/reports`,
        body: options,
    };
    return apiUtility.get(requestOptions);
}

export function createReport(options) {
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
    if (!typeUtility.isString(options.report.detail)) {
        options.report.detail = jsonUtility.stringify(options.report.detail);
    }

    var reportId = options.reportId;
    var requestOptions = {
        endPoint: `/reports/${reportId}`,
        body: options,
    };
    return apiUtility.post(requestOptions).then((response) => {
        return response;
    });
}

export function updateReportArchiveStrategy(options) {
    var requestOptions = {
        endPoint: `/reports/${options.reportId}/archiveStrategy`,
        body: options,
    };
    return apiUtility.post(requestOptions);
}

export function getReportById(reportId) {
    var requestOptions = {
        endPoint: `/reports/${reportId}`,
    };
    return apiUtility.get(requestOptions).then((response) => {
        var body = response.body;
        if (body.report && typeUtility.isString(body.report.detail)) {
            body.report.detail = jsonUtility.parse(body.report.detail);
        }
        return response;
    });
}

export function deleteReportById(reportId) {
    var requestOptions = {
        endPoint: `/reports/${reportId}`,
    };
    return apiUtility.del(requestOptions);
}

export function checkoutReportById(reportId) {
    var requestOptions = {
        endPoint: `/reports/${reportId}/checkout`,
    };
    return apiUtility.post(requestOptions);
}

export function checkinReportById(reportId) {
    var requestOptions = {
        endPoint: `/reports/${reportId}/checkin`,
    };
    return apiUtility.post(requestOptions);
}

//签出迁入 人员记录
export function checkOutReportPeople(reportId, data) {
    var requestOptions = {
        endPoint: `/reports/${reportId}/changeReport`,
        body: data,
    };
    return apiUtility.post(requestOptions);
}
