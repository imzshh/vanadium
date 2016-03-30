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
                    tendencyMetrics: []
                }
            });
        });
    }
    var requestOptions = {
        endPoint: `/dcas/metrics`,
        body: options,
    };
    return apiUtility.get(requestOptions);
}
