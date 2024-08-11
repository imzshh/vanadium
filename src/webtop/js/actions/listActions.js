/**
 * Created by benyue.liu on 2016/10/27.
 */
import * as listApi from '../apis/listApi';

export function listIssueTypesOrReasonsRequest(options) {
    return (dispatch) => {
        listApi
            .lists(options)
            .then(({ response, body }) => {
                dispatch({
                    type: 'listIssueTypesOrReasonsSuccess',
                    issueTypesOrReasons: body.lists,
                });
            })
            .catch((error) => {
                dispatch({
                    type: 'setError',
                    error: error,
                });
            });
    };
}
