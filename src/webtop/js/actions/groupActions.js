import * as groupApi from '../apis/groupApi';

export function listGroupsRequest(options) {
    return dispatch => {
        groupApi.listGroups(options).then(({response, body}) => {
            dispatch({
                type: 'listGroupsSuccess',
                groups: body.groups
            });
        }).catch(error => {
            dispatch({
                type: 'setError',
                error: error,
            });
        });
    };
}
