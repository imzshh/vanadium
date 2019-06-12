import * as apiUtility from '../utilities/apiUtility';

export function viewStatisticData(options) {
    var requestOptions = {
        endPoint: `/dcas/parts/summary`,
        body: options
    };
    return apiUtility.post(requestOptions);
}



