/**
 * Created by Administrator on 2016-7-25.
 */
import * as apiUtility from '../utilities/apiUtility';

if (__MOCK_API__) {
    var idSeed = 1024;
}

export function listFixtures(options) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {
                    groups: []
                }
            });
        });
    }

    var requestOptions = {
        endPoint: `/dcas/catalogs/fixture`
    };
    return apiUtility.get(requestOptions);
}




