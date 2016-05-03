/**
 * Created by jianglei on 2016/4/27.
 */

import * as apiUtility from '../utilities/apiUtility';

export function getModelDetail(option) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {
                    model: null,
                }
            });
        });
    }
    var requestOptions = {
        endPoint: `/dcas/models/${option.modelId}`,
    };
    return apiUtility.get(requestOptions);
}

