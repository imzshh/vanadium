/**
 * Created by jianglei on 2016/3/30.
 */
import * as apiUtility from '../utilities/apiUtility';

if (__MOCK_API__) {
    var idSeed = 1024;
}

export function listTendencyMetrics(options) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {
                    metricSet: {},
                }
            });
        });
    }
    var requestOptions = {
        endPoint: `/dcas/metricSet`,
        body: options,
    };
    return apiUtility.get(requestOptions);
}