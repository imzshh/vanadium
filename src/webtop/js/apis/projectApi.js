/**
 * Created by benyue.liu on 2017/7/19.
 */
import * as apiUtility from '../utilities/apiUtility';

export function listProjects() {
    var requestOptions = {
        endPoint: `/projects`
    };
    return apiUtility.get(requestOptions);
}

export function createProject(options) {
    var requestOptions = {
        endPoint: `/projects`,
        body: options
    };
    return apiUtility.post(requestOptions);
}

export function editProject(options) {
    var requestOptions = {
        endPoint: `/projects/${options.projectId}`,
        body: options
    };
    return apiUtility.post(requestOptions);
}

export function deleteProject(projectId) {
    var requestOptions = {
        endPoint: `/projects/${projectId}`
    };
    return apiUtility.del(requestOptions);
}