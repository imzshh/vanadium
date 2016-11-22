/**
 * Created by benyue.liu on 2016/11/18.
 */
import * as apiUtility from '../utilities/apiUtility';

if (__MOCK_API__) {
    var idSeed = 1024;
}

export function listUploadRepositories() {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {
                    repositories: []
                }
            });
        });
    }
    var requestOptions = {
        endPoint: `/repositories`
    };
    return apiUtility.get(requestOptions);
}