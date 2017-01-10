/**
 * Created by Administrator on 2016/6/6 0006.
 */
import * as apiUtility from '../utilities/apiUtility';

export function getSixSigmasData(options){
    var requestOptions = {
        endPoint: `/dcas/sixSigmaReport`,
        body: options
    };
    return apiUtility.get(requestOptions);
}