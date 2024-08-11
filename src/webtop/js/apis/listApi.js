/**
 * Created by benyue.liu on 2016/5/23.
 */
import * as apiUtility from '../utilities/apiUtility';

export function lists(code) {
    var requestOptions = {
        endPoint: `/lists?codes=${code}`,
    };
    return apiUtility.get(requestOptions);
}

export function addListItem(options) {
    var requestOptions = {
        endPoint: `/listItems`,
        body: options,
    };
    return apiUtility.post(requestOptions);
}

export function editListItem(options, listItemId) {
    var requestOptions = {
        endPoint: `/listItems/${listItemId}`,
        body: options,
    };
    return apiUtility.post(requestOptions);
}

export function deleteListItem(ListItemId) {
    var requestOptions = {
        endPoint: `/listItems/${ListItemId}`,
    };
    return apiUtility.del(requestOptions);
}
