import * as apiUtility from '../utilities/apiUtility';

if (__MOCK_API__) {
    var idSeed = 1024;
}

export function getPartSummary(partId) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {
                    reports: [],
                }
            });
        });
    }
    var requestOptions = {
        endPoint: `/dcas/parts/${partId}/summary`,
    };
    return apiUtility.get(requestOptions);
}

