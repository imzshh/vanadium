import * as apiUtility from '../utilities/apiUtility';

if (__MOCK_API__) {
    var idSeed = 1024;
}


export function viewStatisticData(options) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {
                    summaryStatistic: []
                }
            });
        });
    }
    var requestOptions = {
        endPoint: `/dcas/parts/summary`,
        body: options
    };
    return apiUtility.post(requestOptions);
}



