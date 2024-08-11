/**
 * Created by jiagnlei on 2016-04-29.
 */
import * as apiUtility from '../utilities/apiUtility';

export function listUserSettings() {
    var requestOptions = {
        endPoint: `/userSettings`,
    };
    return apiUtility.get(requestOptions);
}

export function saveUserSettings(options) {
    var requestOptions = {
        endPoint: `/userSettings`,
        body: options,
    };
    return apiUtility.post(requestOptions);
}
