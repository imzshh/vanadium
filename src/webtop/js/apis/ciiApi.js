/**
 * Created by jianglei on 2016/4/27.
 */
import * as apiUtility from '../utilities/apiUtility';

export function getCiiReport(options) {
    var requestOptions = {
        endPoint: `/dcas/ciiReport`,
        body: options,
    };
    return apiUtility.get(requestOptions);
}

export function getCiiItemDetail(options) {
    var requestOptions = {
        endPoint: `/dcas/ciiItemDetail`,
        body: options,
    };
    return apiUtility.get(requestOptions);
}
