/**
 * Created by jiagnlei on 2016-04-29.
 */
import * as apiUtility from '../utilities/apiUtility';

if (__MOCK_API__) {
    var idSeed = 1024;
}

export function listUserSettings() {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {
                    userSettings: []
                }
            });
        });
    }
    var requestOptions = {
        endPoint: `/user_settings`
    };
    return apiUtility.get(requestOptions);
}

export function saveUserSettings(options) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {
                    userSettings: []
                }
            });
        });
    }
    var requestOptions = {
        endPoint: `/user_settings`,
        body: options,
    };
    return apiUtility.post(requestOptions);
}