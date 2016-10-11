/**
 * Created by jianglei on 2016/4/27.
 */
import * as apiUtility from '../utilities/apiUtility';
if (__MOCK_API__) {
    var idSeed = 1024;
}
export function getCiiReport(options) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {
                    ciiStatistics: null,
                }
            });
        });
    }
    var requestOptions = {
        endPoint: `/dcas/ciiReport`,
        body: options,
    };
    return apiUtility.get(requestOptions);
}

export function getCiiItemDetail(options) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {
                    paretoData: null,
                }
            });
        });
    }
    var requestOptions = {
        endPoint: `/dcas/ciiItemDetail`,
        body: options,
    };
    return apiUtility.get(requestOptions);
}