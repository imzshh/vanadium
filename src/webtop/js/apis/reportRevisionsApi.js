import * as apiUtility from '../utilities/apiUtility';
import * as jsonUtility from '../utilities/jsonUtility';
import * as typeUtility from '../utilities/typeUtility';

export function loadReportRevision(revisionId) {
    var requestOptions = {
        endPoint: `/reportRevisions/${revisionId}`,
    };
    return apiUtility.get(requestOptions).then((response) => {
        var body = response.body;
        if (body.reportRevision && typeUtility.isString(body.reportRevision.detail)) {
            body.reportRevision.detail = jsonUtility.parse(body.reportRevision.detail);
        }
        return response;
    });
}
