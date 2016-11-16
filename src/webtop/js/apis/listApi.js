/**
 * Created by benyue.liu on 2016/5/23.
 */
import * as apiUtility from '../utilities/apiUtility';

if (__MOCK_API__) {
    var idSeed = 1024;
}

export function lists(code) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {
                    lists: null
                }
            });
        });
    }
    var requestOptions = {
        endPoint: `/lists?codes=${code}`
    };
    return apiUtility.get(requestOptions);
}

export function addListItem(options) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {
                    listItem : []
                }
            });
        });
    }
    var requestOptions = {
        endPoint: `/listItems`,
        body:options
    };
    return apiUtility.post(requestOptions);
}

export function editListItem(options,listItemId) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {
                    listItem : []
                }
            });
        });
    }
    var requestOptions = {
        endPoint: `/listItems/${listItemId}`,
        body:options
    };
    return apiUtility.post(requestOptions);
}

export function deleteListItem(ListItemId) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {}
            });
        });
    }
    var requestOptions = {
        endPoint: `/listItems/${ListItemId}`
    };
    return apiUtility.del(requestOptions);
}