/**
 * Created by benyue.liu on 2016/10/31.
 */
import * as issueApi from '../apis/issueApi';

export function listPendingIssuesRequest() {
    return dispatch => {
        issueApi.listPendingIssue().then(({response, body}) => {
            dispatch({
                type: 'listPendingIssuesSuccess',
                pendingIssues: body.issues
            });
        }).catch(error => {
            dispatch({
                type: 'setError',
                error: error,
            });
        });
    };
}

export function listPendingIssuesByFuzzyQuery(options) {
    return dispatch => {
        issueApi.listIssueByFuzzyQuery(options).then(({response, body}) => {
            dispatch({
                type: 'listPendingIssuesSuccess',
                pendingIssues: body.issues
            });
        }).catch(error => {
            dispatch({
                type: 'setError',
                error: error,
            });
        });
    };
}

export function listPendingIssuesByAdvancedSearch(options) {
    return dispatch => {
        issueApi.listIssueByAdvancedSearch(options).then(({response, body}) => {
            dispatch({
                type: 'listPendingIssuesSuccess',
                pendingIssues: body.issues
            });
        }).catch(error => {
            dispatch({
                type: 'setError',
                error: error,
            });
        });
    };
}