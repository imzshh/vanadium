/**
 * Created by benyue.liu on 2016/10/31.
 */
import * as issueApi from '../apis/issueApi';

export function listPendingIssuesCountRequest() {
    return (dispatch) => {
        issueApi
            .listPendingIssuesCount()
            .then(({ response, body }) => {
                dispatch({
                    type: 'listPendingIssuesCountSuccess',
                    pendingIssuesCount: body.count,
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
