/**
 * Created by benyue.liu on 2016/5/3.
 */
import * as apiUtility from '../utilities/apiUtility';

export function editPwd(options) {
    var requestOptions = {
        endPoint: `/changePassword`,
        body: options,
    };
    return apiUtility.post(requestOptions);
}
