/**
 * Created by benyue.liu on 2017/7/11.
 */
import * as apiUtility from '../utilities/apiUtility';
import * as jsonUtility from '../utilities/jsonUtility';
import * as typeUtility from '../utilities/typeUtility';

export function createReportArchive(options) {
    if (!typeUtility.isString(options.detail)) {
        options.detail = jsonUtility.stringify(options.detail);
    }
    var requestOptions = {
        endPoint: `/reportArchives`,
        body: { reportArchive: options },
    };
    return apiUtility.post(requestOptions);
}

export function listReportArchives(options) {
    var requestOptions = {
        endPoint: `/reports/${options.reportId}/archives`,
        body: options,
    };
    return apiUtility.get(requestOptions);
}

export function getReportArchiveDetails(reportArchiveId) {
    var requestOptions = {
        endPoint: `/reportArchives/${reportArchiveId}`,
    };
    return apiUtility.get(requestOptions).then((response) => {
        var body = response.body;
        if (body.reportArchive && typeUtility.isString(body.reportArchive.detail)) {
            body.reportArchive.detail = jsonUtility.parse(body.reportArchive.detail);
        }
        return response;
    });
}

export function listLatestArchivedReportScreenshots(amount, search) {
    var requestOptions = {
        endPoint: `/reportArchives/screenshots?archiveAmount=${amount}&search=${search ? encodeURIComponent(search) : ''}`,
    };
    return apiUtility.get(requestOptions);
}

export function listReportArchiveScreenshots(reportArchiveId) {
    var requestOptions = {
        endPoint: `/reportArchives/${reportArchiveId}/screenshots`,
    };
    return apiUtility.get(requestOptions);
}

export function updateReportArchiveState(reportArchiveId, state) {
    var requestOptions = {
        endPoint: `/reportArchives/${reportArchiveId}/state`,
        body: { state },
    };
    return apiUtility.post(requestOptions);
}
