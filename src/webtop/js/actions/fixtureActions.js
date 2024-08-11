/**
 * Created by Administrator on 2016-7-25.
 */
import * as fixtureApi from '../apis/fixtureApi';

export function listFixturesRequest(stationId) {
    return (dispatch) => {
        fixtureApi
            .listFixtures(stationId)
            .then(({ response, body }) => {
                dispatch({
                    type: 'listFixturesSuccess',
                    stationId: stationId,
                    fixtures: body.fixtures,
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
