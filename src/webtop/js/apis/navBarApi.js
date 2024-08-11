/**
 * Created by benyue.liu on 2016/4/20.
 */
import * as apiUtility from '../utilities/apiUtility';

export function listNavBar() {
    var requestOptions = {
        endPoint: `/nav_bars`,
    };
    return apiUtility.get(requestOptions);
}
