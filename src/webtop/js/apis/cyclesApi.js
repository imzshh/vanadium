/**
 * Created by benyue.liu on 2016/5/16.
 */
import * as apiUtility from '../utilities/apiUtility';

export function getCycleDetail(cycleId) {
    var requestOptions = {
        endPoint: `/dcas/cycles/${cycleId}`,
    };
    return apiUtility.get(requestOptions);
}

export function listCycles(options) {
    var requestOptions = {
        endPoint: `/dcas/cycles`,
        body: options,
    };
    return apiUtility.get(requestOptions);
}

export function listPagedCycles(options) {
    var requestOptions = {
        endPoint: `/dcas/pagedCycles`,
        body: options,
    };
    return apiUtility.get(requestOptions);
}

export function importCycles(options) {
    var requestOptions = {
        endPoint: `/dcas/cycles`,
        body: options,
    };
    return apiUtility.post(requestOptions);
}

export function deleteCycle(sampleId) {
    var requestOptions = {
        endPoint: `/dcas/cycles/${sampleId}`,
    };
    return apiUtility.del(requestOptions);
}

export function cycleRecoding(options) {
    var requestOptions = {
        endPoint: `/dcas/cycles`,
        body: options,
    };
    return apiUtility.post(requestOptions);
}
