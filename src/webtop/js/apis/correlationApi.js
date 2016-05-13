/**
 * Created by jianglei on 2016/4/27.
 */
import * as apiUtility from '../utilities/apiUtility';
if (__MOCK_API__) {
    var idSeed = 1024;
}
export function getCorrelationData(options) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {
                    correlationData: null,
                }
            });
        });
    }
    var requestOptions = {
        endPoint: `/correlationData`,
        body: options,
    };
    return apiUtility.get(requestOptions);
}