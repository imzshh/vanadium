/**
 * Created by benyue.liu on 2016/5/16.
 */
import * as apiUtility from '../utilities/apiUtility';

if (__MOCK_API__) {
    var idSeed = 1024;
}

export function listCycles(options) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {
                    samples: [],
                    pagingResult: [],
                    sample: [],
                    measuredValue: []
                }
            });
        });
    }
    var requestOptions = {
        endPoint: `/dcas/cycles`,
        body:options
    };
    return apiUtility.get(requestOptions);
}

export function listPagedCycles(options) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {
                    cycles: [],
                }
            });
        });
    }
    var requestOptions = {
        endPoint: `/dcas/pagedCycles`,
        body:options
    };
    return apiUtility.get(requestOptions);
}

export function importCycles(options) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {

                }
            });
        });
    }
    var requestOptions = {
        endPoint: `/dcas/cycles`,
        body:options
    };
    return apiUtility.post(requestOptions);
}

export function deleteCycle(sampleId) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {}
            });
        });
    }
    var requestOptions = {
        endPoint: `/dcas/cycles/${sampleId}`
    };
    return apiUtility.del(requestOptions);
}

export function cycleRecoding (options) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {}
            })
        });
    }
    var requestOptions = {
        endPoint: `/dcas/cycles`,
        body: options
    };
    return apiUtility.post(requestOptions);
}