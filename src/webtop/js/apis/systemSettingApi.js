/**
 * Created by benyue.liu on 2016/4/19.
 */
import * as apiUtility from '../utilities/apiUtility';

export function listSystemSetting() {
    var requestOptions = {
        endPoint: `/settings/system`,
    };
    return apiUtility.get(requestOptions);
}

export function saveSystemSettings(options) {
    var requestOptions = {
        endPoint: `/settings/system`,
        body: options,
    };
    return apiUtility.post(requestOptions);
}

export function testSmsSetting(options) {
    var requestOptions = {
        endPoint: `/smsTest`,
        body: options,
    };
    return apiUtility.get(requestOptions);
}

export function testEmailSetting(options) {
    var requestOptions = {
        endPoint: `/emailTest`,
        body: options,
    };
    return apiUtility.get(requestOptions);
}
