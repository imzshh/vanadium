/**
 * Created by benyue.liu on 2017/7/19.
 */
import * as projectApi from '../apis/projectApi';

export function listProjectsRequest(callback) {
    return (dispatch) => {
        projectApi
            .listProjects()
            .then(({ response, body }) => {
                dispatch({
                    type: 'listProjectsSuccess',
                    projects: body.projects,
                });
                callback && callback(null, body.projects);
            })
            .catch((error) => {
                dispatch({
                    type: 'setError',
                    error: error,
                });
                callback && callback(error);
            });
    };
}
