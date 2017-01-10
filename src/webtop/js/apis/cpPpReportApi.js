/**
 * Created by jianglei on 2016/3/30.
 */
import * as apiUtility from '../utilities/apiUtility';

export function listcPPpReport(options) {
    var requestOptions = {
        endPoint: `/dcas/cpPpReport`,
        body: options,
    };
    return apiUtility.get(requestOptions);
}
