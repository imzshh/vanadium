/**
 * Created by benyue.liu on 2016/5/3.
 */
import * as apiUtility from '../utilities/apiUtility';

if (__MOCK_API__) {
    var idSeed = 1024;
}

export function listImportFeeds(){
    if(__MOCK_API__){
        return new Promise((resolve) => {
            resolve({
                body:{
                    importFeeds:[]
                }
            });
        });
    }
    var requestOptions = {
        endPoint: `/importFeeds`
    };
    return apiUtility.get(requestOptions);
}

export function editImportFeeds(importFeedsId,options){
    if(__MOCK_API__){
        return new Promise((resolve) => {
            resolve({
                body:{
                    importFeed:[]
                }
            });
        });
    }
    var requestOptions = {
        endPoint: `/importFeeds/${importFeedsId}`,
        body:options
    };
    return apiUtility.post(requestOptions);
}

export function addImportFeeds(options){
    if(__MOCK_API__){
        return new Promise((resolve) => {
            resolve({
                body:{
                    importFeed:[]
                }
            });
        });
    }
    var requestOptions = {
        endPoint: `/importFeeds`,
        body:options
    };
    return apiUtility.post(requestOptions);
}

export function deleteImportFeeds(importFeedsId){
    if(__MOCK_API__){
        return new Promise((resolve) => {
            resolve({
                body:{}
            });
        });
    }
    var requestOptions = {
        endPoint: `/importFeeds/${importFeedsId}`
    };
    return apiUtility.del(requestOptions);
}