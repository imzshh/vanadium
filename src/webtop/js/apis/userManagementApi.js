/**
 * Created by benyue.liu on 2016/4/22.
 */
import * as apiUtility from '../utilities/apiUtility';

if (__MOCK_API__) {
    var idSeed = 1024;
}

export function listUsers() {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {
                    users: []
                }
            });
        });
    }
    var requestOptions = {
        endPoint: `/users`
    };
    return apiUtility.get(requestOptions);
}

export function editUser(id,options){
    console.log(id);
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {}
            });
        });
    }
    var requestOptions = {
        endPoint: `/users/${id}`,
        body:options
    };
    return apiUtility.post(requestOptions);
}

export function addOneUser(options){
    if(__MOCK_API__){
        return new Promise((resolve) => {
            resolve({
                body:{}
            });
        });
    }
    var requestOptions = {
        endPoint: `/users`,
        body:options
    };
    return apiUtility.post(requestOptions);
}

export function delUser(id){
    if(__MOCK_API__){
        return new Promise((resolve) => {
            resolve({
                body:{}
            });
        });
    }
    var requestOptions = {
        endPoint: `/users/${id}`
    };
    return apiUtility.del(requestOptions);
}

export function editUserPwd(options){
    if(__MOCK_API__){
        return new Promise((resolve) => {
            resolve({
                body:{}
            });
        });
    }
    var requestOptions = {
        endPoint: `/users/${options.userId}/resetPassword`,
        body: options
    };
    return apiUtility.post(requestOptions);
}

export function getUserSystemPermissions(userId) {

}