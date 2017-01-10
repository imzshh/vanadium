/**
 * Created by jianglei on 2016/3/29.
 */
import * as apiUtility from '../utilities/apiUtility';

export function listRegionFeatures(type, id) {
    if (type == 'part') {
        type = 'model';
    }
    var requestOptions = {
        endPoint: `/dcas/${type}/${id}/features`,
    };
    return apiUtility.get(requestOptions);
}
