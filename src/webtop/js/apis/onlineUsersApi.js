/**
 * Created by benyue.liu on 2016/10/9.
 */
import * as apiUtility from '../utilities/apiUtility';

export function listOnlineUsers() {
    var requestOptions = {
        endPoint: `/admin/onlineUsers`,
    };
    return apiUtility.get(requestOptions);
}

export function deleteOnlineUser(tokenId) {
    var requestOptions = {
        endPoint: `/admin/onlineUsers/${tokenId}`,
    };
    return apiUtility.del(requestOptions);
}
