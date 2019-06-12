/**
 * Created by benyue.liu on 2017/1/5.
 */
import * as apiUtility from '../utilities/apiUtility';

export function listParts() {
    var requestOptions = {
        endPoint: `/catalogs/part`
    };
    return apiUtility.get(requestOptions);
}