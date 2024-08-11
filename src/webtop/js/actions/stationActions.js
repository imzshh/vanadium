/**
 * Created by Administrator on 2016-7-25.
 */
import * as stationApi from '../apis/stationApi';

export function listStationsRequest() {
    return (dispatch) => {
        stationApi
            .getStationCatalog()
            .then(({ response, body }) => {
                dispatch({
                    type: 'getStationCatalogSuccess',
                    stationCatalog: body,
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
