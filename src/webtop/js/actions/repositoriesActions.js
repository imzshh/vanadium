/**
 * Created by benyue.liu on 2016/11/18.
 */
import * as repositoriesApi from '../apis/repositoriesApi';

export function listRepositories() {
    return (dispatch) => {
        repositoriesApi
            .listUploadRepositories()
            .then(({ response, body }) => {
                dispatch({
                    type: 'listRepositoriesSuccess',
                    repositories: body.repositories,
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
