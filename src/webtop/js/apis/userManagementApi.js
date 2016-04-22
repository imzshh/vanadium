/**
 * Created by benyue.liu on 2016/4/22.
 */
import * as apiUtility from '../utilities/apiUtility';

if (__MOCK_API__) {
    var idSeed = 1024;
}

export function getUserManagementFormData() {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {
                    userMgrFormData: []
                }
            });
        });
    }
    var requestOptions = {
        endPoint: `/`
    };
    return apiUtility.get(requestOptions);
}