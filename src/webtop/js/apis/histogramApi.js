/**
 * Created by jianglei on 2016/4/27.
 */
import * as apiUtility from '../utilities/apiUtility';
if (__MOCK_API__) {
    var idSeed = 1024;
}
export function getHistogramData(options) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {
                    histogramData: null,
                }
            });
        });
    }
    var requestOptions = {
        endPoint: `/dcas/histogramData`,
        body: options,
    };
    return apiUtility.get(requestOptions);
}