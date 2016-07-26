/**
 * Created by Administrator on 2016-7-19.
 */
import * as apiUtility from '../utilities/apiUtility';

if (__MOCK_API__) {
    var idSeed = 1024;
}

export function listProductQuality(options){
    if(__MOCK_API__){
        return new Promise((resolve) => {
            resolve({
                body:{
                    permissions:[]
                }
            });
        });
    }
    var requestOptions = {
        endPoint: `/dcas/metricSet`,
        body: options
    };
    return apiUtility.get(requestOptions);
}
