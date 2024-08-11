import * as apiUtility from '../utilities/apiUtility.js';

export function getCurrentUser() {
    var requestOptions = {
        endPoint: '/userProfile',
    };
    return apiUtility.get(requestOptions);
}

export function setCurrentUser(options) {
    var requestOptions = {
        endPoint: `/userProfile`,
        body: options,
    };
    return apiUtility.post(requestOptions);
}
