import * as apiUtility from '../utilities/apiUtility.js';

export function getSettings() {
    var requestOptions = {
        endPoint: '/settings',
    };
    return apiUtility.get(requestOptions);
}
