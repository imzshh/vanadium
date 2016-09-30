/**
 * Created by Administrator on 2016-7-20.
 */
import * as apiUtility from '../utilities/apiUtility';
if (__MOCK_API__) {
    var idSeed = 1024;
}


export function getMetricSet(options) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {
                    metricSet: null
                }
            });
        });
    }
    var requestOptions = {
        endPoint: `/dcas/metricSet`,
        body: options
    };
    return apiUtility.get(requestOptions);
}
