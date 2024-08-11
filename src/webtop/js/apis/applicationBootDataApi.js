/**
 * Created by benyue.liu on 2016/12/20.
 */
import * as apiUtility from '../utilities/apiUtility.js';

export function getApplicationBootData() {
    var requestOptions = {
        endPoint: '/applicationBootData',
    };
    return apiUtility.get(requestOptions);
}
