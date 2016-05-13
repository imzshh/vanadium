/**
 * Created by jianglei on 2016/4/27.
 */
import * as apiUtility from '../utilities/apiUtility';
if (__MOCK_API__) {
    var idSeed = 1024;
}
export function getCiiData(options) {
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
        endPoint: `/ciiData`,
        body: options,
    };
    return apiUtility.get(requestOptions);
}

export function getCiiItemData(options) {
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
        endPoint: `/ciiItemDetails`,
        body: options,
    };
    return apiUtility.get(requestOptions);
}