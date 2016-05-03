/**
 * Created by benyue.liu on 2016/4/19.
 */
import * as apiUtility from '../utilities/apiUtility';

if (__MOCK_API__) {
    var idSeed = 1024;
}

export function listSystemSetting() {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {
                    systemSettings: []
                }
            });
        });
    }
    var requestOptions = {
        endPoint: `/system_settings`
    };
    return apiUtility.get(requestOptions);
}

export function sysSetFormSubmit(options) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {}
            })
        })
    }
    var requestOptions = {
        endPoint: `/system_settings`,
        body: options
    };
    return apiUtility.post(requestOptions);
}

export function mobileNoSendTestSubmit(options){
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {
                    isSuccess:[]
                }
            })
        })
    }
    var requestOptions = {
        endPoint: `/smsTest`,
        body: options
    };
    return apiUtility.get(requestOptions);
}

export function emailSendTestSubmit(options){
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {
                    isSuccess:[]
                }
            })
        })
    }
    var requestOptions = {
        endPoint: `/emailTest`,
        body: options
    };
    return apiUtility.get(requestOptions);
}