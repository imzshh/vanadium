/**
 * Created by idas on 2016/8/1.
 */
import * as apiUtility from '../utilities/apiUtility';

if (__MOCK_API__) {
    var idSeed = 1024;
}

export function getFixtureSummaries(options) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {
                    reports: null
                }
            });
        });
    }

    var requestOptions = {
        endPoint: `/dcas/fixtureSummaries`,
        body: options
    };
    return apiUtility.get(requestOptions);
}
