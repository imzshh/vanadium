/**
 * Created by jianglei on 2016/4/27.
 */
import * as apiUtility from '../utilities/apiUtility';

export function getHistogramData(options) {
    var requestOptions = {
        endPoint: `/dcas/histogram`,
        body: options,
    };
    return apiUtility.get(requestOptions);
}
