/**
 * Created by benyue.liu on 2016/10/31.
 */
import * as issueApi from '../apis/issueApi';

export function listMyIssuesRequest() {
    return dispatch => {
        issueApi.listMyIssue().then(({response, body}) => {
            dispatch({
                type: 'listMyIssuesSuccess',
                myIssues: body.issues
            });
        }).catch(error => {
            dispatch({
                type: 'setError',
                error: error,
            });
        });
    };
}