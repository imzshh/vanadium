/**
 * Created by benyue.liu on 2016/10/27.
 */
import * as apiUtility from '../utilities/apiUtility';
import * as typeUtility from '../utilities/typeUtility';
import * as jsonUtility from '../utilities/jsonUtility.js';
if (__MOCK_API__) {
    var idSeed = 1024;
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
    if (!typeUtility.isString(options.issue.detail)) {
        if ( options.issue.detail.parts && !typeUtility.isString(options.issue.detail.parts)) {
            options.issue.detail.parts = jsonUtility.stringify( options.issue.detail.parts);
        }
        options.issue.detail = jsonUtility.stringify(options.issue.detail);
    }
    var requestOptions = {
        endPoint: `/qs/issues`,
        body: options
    };
    return apiUtility.post(requestOptions).then((response) => {
        var body = response.body;
        if (body.issue && typeUtility.isString(body.issue.detail)) {
            body.issue.detail = jsonUtility.parse(body.issue.detail);
            if (body.issue.detail && typeUtility.isString(body.issue.detail.parts)) {
                body.issue.detail.parts = jsonUtility.parse(body.issue.detail.parts);
            }
        }
        return response;
    });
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
    return apiUtility.get(requestOptions).then(response => {
        var body = response.body;
        if (body.issue && typeUtility.isString(body.issue.detail)) {
            body.issue.detail = jsonUtility.parse(body.issue.detail);
            if (body.issue.detail && typeUtility.isString(body.issue.detail.parts)) {
                body.issue.detail.parts = jsonUtility.parse(body.issue.detail.parts);
            }
        }
        return response;
    });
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
    if (!typeUtility.isString(options.issue.detail)) {
        if ( options.issue.detail.parts && !typeUtility.isString(options.issue.detail.parts)) {
            options.issue.detail.parts = jsonUtility.stringify( options.issue.detail.parts);
        }
        options.issue.detail = jsonUtility.stringify(options.issue.detail);
    }
    var requestOptions = {
        endPoint: `/qs/issues/${options.issueId}`,
        body: options
    };
    return apiUtility.post(requestOptions).then(response => {
        var body = response.body;
        if (body.issue && typeUtility.isString(body.issue.detail)) {
            body.issue.detail = jsonUtility.parse(body.issue.detail);
            if (body.issue.detail && typeUtility.isString(body.issue.detail.parts)) {
                body.issue.detail.parts = jsonUtility.parse(body.issue.detail.parts);
            }
        }
        return response;
    });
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

export function listPendingIssue() {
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
        endPoint: `/qs/issues/pending`
    };
    return apiUtility.get(requestOptions);
}

export function listMyIssue() {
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
        endPoint: `/qs/issues/my`
    };
    return apiUtility.get(requestOptions);
}

export function listArchivedIssue() {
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
        endPoint: `/qs/issues/archived`
    };
    return apiUtility.get(requestOptions);
}

export function listUncompletedIssue() {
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
        endPoint: `/qs/issues/uncompleted`
    };
    return apiUtility.get(requestOptions);
}

export function listCanceledIssue() {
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
        endPoint: `/qs/issues/Canceled`
    };
    return apiUtility.get(requestOptions);
}

export function listIssueByFuzzyQuery(options) {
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
        endPoint: `/qs/issues/${options.queryType}/fuzzyQuery`,
        body: options
    };
    return apiUtility.get(requestOptions);
}

export function listIssueByAdvancedSearch(options) {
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
        endPoint: `/qs/issues/${options.queryType}/advancedSearch`,
        body: options
    };
    return apiUtility.post(requestOptions);
}