/**
 * Created by benyue.liu on 2016/4/27.
 */
import * as apiUtility from '../utilities/apiUtility';

if (__MOCK_API__) {
    var idSeed = 1024;
}

export function getdepartmentsList(){
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {
                    departments: []
                }
            });
        });
    }
    var requestOptions = {
        endPoint: `/departments`
    };
    return apiUtility.get(requestOptions);
}
