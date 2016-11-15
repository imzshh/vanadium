/**
 * Created by benyue.liu on 2016/11/14.
 */
import * as apiUtility from '../utilities/apiUtility';

if (__MOCK_API__) {
    var idSeed = 1024;
}

export function uploadFile(options) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {
                    file: [],
                }
            });
        });
    }
    var requestOptions = {
        endPoint: `/upload/files`,
        body: options,
    };
    return apiUtility.upload(requestOptions);
}