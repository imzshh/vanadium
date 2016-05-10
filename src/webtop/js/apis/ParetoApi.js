/**
 * Created by jianglei on 2016/4/27.
 */
import * as apiUtility from '../utilities/apiUtility';
if (__MOCK_API__) {
    var idSeed = 1024;
}
export function getParetoData(options) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {
                    paretoData: null,
                    totalCount: 0,
                }
            });
        });
    }
    var requestOptions = {
        endPoint: `/dcas/pareto`,
        body: options,
    };
    return apiUtility.get(requestOptions);
}