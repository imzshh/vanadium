/**
 * Created by benyue.liu on 2016/5/3.
 */
import * as apiUtility from '../utilities/apiUtility';

export function listImportFeeds(){
    var requestOptions = {
        endPoint: `/importFeeds`
    };
    return apiUtility.get(requestOptions);
}

export function editImportFeeds(importFeedId,options){
    options.id=importFeedId;
    var requestOptions = {
        endPoint: `/importFeeds/${importFeedId}`,
        body:options
    };
    return apiUtility.post(requestOptions);
}

export function addImportFeeds(options){
    var requestOptions = {
        endPoint: `/importFeeds`,
        body:options
    };
    return apiUtility.post(requestOptions);
}

export function deleteImportFeeds(importFeedId){
    var requestOptions = {
        endPoint: `/importFeeds/${importFeedId}`
    };
    return apiUtility.del(requestOptions);
}