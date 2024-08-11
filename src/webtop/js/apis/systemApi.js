import * as apiUtility from '../utilities/apiUtility';

export function initializeSystem(option) {
    var requestOptions = {
        endPoint: `/system/initialize`,
        body: option,
    };
    return apiUtility.post(requestOptions);
}
