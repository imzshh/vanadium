/**
 * Created by benyue.liu on 2017/1/5.
 */
import * as apiUtility from '../utilities/apiUtility';

export function listParts(options) {
    var requestOptions = {
        endPoint: `/catalogs/part`,
        params: options,
    };
    return apiUtility.get(requestOptions);
}
