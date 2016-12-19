/**
 * Created by Administrator on 2016-7-25.
 */
import * as stationApi from '../apis/stationApi';

export function listStationsRequest() {
    return dispatch => {
        stationApi.listProductStationGroups().then(({response, body}) => {
            dispatch({
                type: 'listStationsSuccess',
                stationGroups: body.groups
            });
        }).catch(error => {
            dispatch({
                type: 'setError',
                error: error,
            });
        });
    };
}

