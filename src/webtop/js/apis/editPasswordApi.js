/**
 * Created by benyue.liu on 2016/5/3.
 */
import * as apiUtility from '../utilities/apiUtility';

if (__MOCK_API__) {
    var idSeed = 1024;
}

export function editPwd(options){
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {}
            });
        });
    }
    var requestOptions = {
        endPoint: `/changePassword`,
        body:options
    };
    return apiUtility.post(requestOptions);
}