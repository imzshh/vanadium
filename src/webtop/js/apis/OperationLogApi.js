/**
 * Created by spicy on 2016/10/9.
 */
import * as apiUtility from '../utilities/apiUtility';
import * as jsonUtility from '../utilities/jsonUtility.js';
import * as typeUtility from '../utilities/typeUtility.js';

export function listOperationLogs(options) {
    var requestOptions = {
        endPoint: `/admin/operationLogs`,
        body: options,
    };
    return apiUtility.get(requestOptions).then((response) => {
        let body = response.body.operationLogs;
        body.forEach((operationLog) => {
            let beforeModifyObject = operationLog.detail.beforeModifyObject;
            let afterModifyObject = operationLog.detail.afterModifyObject;
            if (typeUtility.isString(afterModifyObject)) {
                operationLog.detail.afterModifyObject = jsonUtility.parse(afterModifyObject);
            }
            if (typeUtility.isString(beforeModifyObject)) {
                operationLog.detail.beforeModifyObject = jsonUtility.parse(beforeModifyObject);
            }
        });
        return response;
    });
}
