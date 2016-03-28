import * as groupApi from '../apis/groupApi';
import * as webtopUtility from '../utilities/webtopUtility';

export function listGroupsRequest(options) {
    return dispatch => {
        groupApi.listGroups(options).then(({response, body}) => {
            const err = body.error;
            if (err) {
                dispatch({
                    type: 'setErrorMessage',
                    error: body.error,
                });
                return;
            }
            dispatch({
                type: 'listGroupsSuccess',
                groups: body.groups
            });
        });
    };
}
