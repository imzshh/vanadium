/**
 * Created by Administrator on 2016-7-25.
 */
import * as fixtureApi from '../apis/fixtureApi';

export function listFixturesRequest() {
    return dispatch => {
        fixtureApi.listFixtures().then(({response, body}) => {
            dispatch({
                type: 'listFixturesSuccess',
                fixtures: body.groups
            });
        }).catch(error => {
            dispatch({
                type: 'setError',
                error: error,
            });
        });
    };
}

