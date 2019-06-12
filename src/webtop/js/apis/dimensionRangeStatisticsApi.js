/**
 * Created by benyue.liu on 2017/1/9.
 */
import * as apiUtility from '../utilities/apiUtility';

export function listDimensionRangeStatistics(options) {
    var requestOptions = {
        endPoint: `/dcas/dimensionRangeStatistics`,
        body: options,
    };
    return apiUtility.post(requestOptions);
}
