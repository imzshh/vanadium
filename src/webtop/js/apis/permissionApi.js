/**
 * Created by benyue.liu on 2016/4/27.
 */
import * as apiUtility from '../utilities/apiUtility';

if (__MOCK_API__) {
    var idSeed = 1024;
}

export function getAppointUserPermissions(userId){
    if(__MOCK_API__){
        return new Promise((resolve) => {
            resolve({
                body:{
                    permissions:[]
                }
            });
        });
    }
    var requestOptions = {
        endPoint: `/users/${userId}/systemPermissions`
    };
    return apiUtility.get(requestOptions);
}

export function editAppointUserPermissionsSubmit(options){
    if(__MOCK_API__){
        return new Promise((resolve) => {
            resolve({
                body:{}
            });
        });
    }
    var requestOptions = {
        endPoint: `/users/${options.userId}/systemPermissions`,
        body:options
    };
    return apiUtility.post(requestOptions);
}

export function setAppointPartPermissions(options){
    if(__MOCK_API__){
        return new Promise((resolve) => {
            resolve({
                body:{}
            });
        });
    }
    var requestOptions = {
        endPoint: `/partPermissions`,
        body:options
    };
    return apiUtility.post(requestOptions);
}