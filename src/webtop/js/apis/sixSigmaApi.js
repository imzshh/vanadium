/**
 * Created by Administrator on 2016/6/6 0006.
 */
import * as apiUtility from '../utilities/apiUtility';

if (__MOCK_API__) {
    var idSeed = 1024;
}

export function getSixSigmasData(options){
    if(__MOCK_API__){
        return new Promise((resolve) => {
            resolve({
                body:{
                    series:[]
                }
            });
        });
    }
    var requestOptions = {
        endPoint: `/dcas/sixSigmaReport`,
        body: options
    };
    return apiUtility.get(requestOptions);
}