/**
 * Created by benyue.liu on 2016/10/27.
 */
import * as apiUtility from '../utilities/apiUtility';
if (__MOCK_API__) {
    var idSeed = 1024;
}
export function listIssues() {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {
                    issues: null,
                }
            });
        });
    }
    var requestOptions = {
        endPoint: `/qs/issues`
    };
    return apiUtility.get(requestOptions);
}

export function createIssue(options) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {
                    issue: null,
                }
            });
        });
    }
    var requestOptions = {
        endPoint: `/qs/issues`,
        body: options
    };
    return apiUtility.post(requestOptions);
}

export function viewIssue(issueId) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {
                    issue: null,
                }
            });
        });
    }
    var requestOptions = {
        endPoint: `/qs/issues/${issueId}`
    };
    return apiUtility.get(requestOptions);
}

export function editIssue(options) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {
                    issue: null,
                }
            });
        });
    }
    var requestOptions = {
        endPoint: `/qs/issues/${options.issueId}`,
        body: options
    };
    return apiUtility.post(requestOptions);
}

export function deleteIssue(issueId) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {
                    issue: null,
                }
            });
        });
    }
    var requestOptions = {
        endPoint: `/qs/issues/${issueId}`
    };
    return apiUtility.del(requestOptions);
}

export function listPendingIssue(userId) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {
                    issues: [],
                }
            });
        });
    }
    var requestOptions = {
        endPoint: `/qs/issues/pending/${userId}`
    };
    return apiUtility.get(requestOptions);
}

export function listMyIssue(userId) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {
                    issues: [],
                }
            });
        });
    }
    var requestOptions = {
        endPoint: `/qs/issues/my/${userId}`
    };
    return apiUtility.get(requestOptions);
}

export function listIssueLibrary() {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {
                    issues: [],
                }
            });
        });
    }
    var requestOptions = {
        endPoint: `/qs/issues/library`
    };
    return apiUtility.get(requestOptions);
}

