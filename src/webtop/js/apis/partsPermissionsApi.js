/**
 * Created by benyue.liu on 2016/10/11.
 */
import * as apiUtility from '../utilities/apiUtility';

export function listPartPermissions(modelId) {
    var requestOptions = {
        endPoint: `/dcas/models/${modelId}/permissions`,
    };
    return apiUtility.get(requestOptions);
}

export function editPartPermissions(options) {
    var requestOptions = {
        endPoint: `/dcas/models/${options.modelId}/permissions`,
        body: options,
    };
    return apiUtility.post(requestOptions);
}

export function addPartPermissions(options) {
    var requestOptions = {
        endPoint: `/dcas/modelPermissions`,
        body: options,
    };
    return apiUtility.post(requestOptions);
}
