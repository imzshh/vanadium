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

export function editImportFeeds(importFeedId,options){
    if(__MOCK_API__){
        return new Promise((resolve) => {
            resolve({
                body:{
                    importFeed:[]
                }
            });
        });
    }
    options.id=importFeedId;
    var requestOptions = {
        endPoint: `/importFeeds/${importFeedId}`,
        body:options
    };
    console.log(requestOptions);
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

export function deleteImportFeeds(importFeedId){
    if(__MOCK_API__){
        return new Promise((resolve) => {
            resolve({
                body:{}
            });
        });
    }
    var requestOptions = {
        endPoint: `/importFeeds/${importFeedId}`
    };
    return apiUtility.del(requestOptions);
}