/**
 * Created by jianglei on 2016/4/27.
 */
import * as apiUtility from '../utilities/apiUtility';

export function getParetoReport(options) {
    var requestOptions = {
        endPoint: `/dcas/paretoReport`,
        body: options,
    };
    return apiUtility.get(requestOptions);
}
