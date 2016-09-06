/**
 * Created by benyue.liu on 2016/5/16.
 */
import * as apiUtility from '../utilities/apiUtility';

if (__MOCK_API__) {
    var idSeed = 1024;
}

export function listQueryMeasuredValuesResult(options){
    if(__MOCK_API__){
        return new Promise((resolve) => {
            resolve({
                body:{
                    queryMeasuredValuesResult :{
                        samples: [],
                        points: [],
                        measuredValues: []
                    }
                }
            });
        });
    }
    var requestOptions = {
        endPoint: `/dataExporting`,
        body:options
    };
    return apiUtility.get(requestOptions);
}