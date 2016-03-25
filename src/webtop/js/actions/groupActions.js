import * as groupApi from '../apis/groupApi';
import * as webtopUtility from '../utilities/webtopUtility';

export function listGroupsRequest(options, callback) {
    console.log('listGroupsRequest')
    return dispatch => {
        groupApi.listGroups(options).then(({response, body}) => {
            const err = body.error;
            if (err) {
                dispatch({
                    type: 'setErrorMessage',
                    error: body.error,
                });
                callback(err);
                return;
            }
            dispatch({
                type: 'listGroupsSuccess',
                groups: body.groups
            });
            callback();
        });
    };
}
