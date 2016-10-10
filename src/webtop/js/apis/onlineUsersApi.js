/**
 * Created by benyue.liu on 2016/10/9.
 */
import * as apiUtility from '../utilities/apiUtility';
if (__MOCK_API__) {
    var idSeed = 1024;
}

export function listOnlineUsers() {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {
                    onlineUsers: []
                }
            });
        });
    }
    var requestOptions = {
        endPoint: `/admin/onlineUsers`
    };
    return apiUtility.get(requestOptions);
}

export function deleteOnlineUser(tokenId) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {}
            });
        });
    }
    var requestOptions = {
        endPoint: `/admin/onlineUsers/${tokenId}`
    };
    return apiUtility.del(requestOptions);
}