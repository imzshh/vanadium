/**
 * Created by jianglei on 2016/3/29.
 */
import * as apiUtility from '../utilities/apiUtility';

if (__MOCK_API__) {
    var idSeed = 1024;
}

export function listRegionFeatures(type, id) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {
                    listRegionFeatures: [],
                    codes: [],
                }
            });
        });
    }
    if (type == 'part') {
        type = 'model';
    }
    var requestOptions = {
        endPoint: `/dcas/${type}/${id}/features`,
    };
    return apiUtility.get(requestOptions);
}
