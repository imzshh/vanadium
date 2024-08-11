/**
 * Created by benyue.liu on 2017/1/5.
 */
import * as apiUtility from '../utilities/apiUtility';

export function createPartGroup(options) {
    var requestOptions = {
        endPoint: `/dcas/partGroups`,
        body: options,
    };
    return apiUtility.post(requestOptions);
}

export function editPartGroup(options) {
    var requestOptions = {
        endPoint: `/dcas/partGroups/${options.groupId}`,
        body: options,
    };
    return apiUtility.post(requestOptions);
}

export function deletePartGroup(groupId) {
    var requestOptions = {
        endPoint: `/dcas/partGroups/${groupId}`,
    };
    return apiUtility.del(requestOptions);
}

export function addPartInPartGroup(options) {
    var requestOptions = {
        endPoint: `/dcas/partGroups/${options.groupId}/parts/${options.partId}`,
    };
    return apiUtility.post(requestOptions);
}

export function deletePartInPartGroup(options) {
    var requestOptions = {
        endPoint: `/dcas/partGroups/${options.groupId}/parts/${options.partId}`,
    };
    return apiUtility.del(requestOptions);
}
