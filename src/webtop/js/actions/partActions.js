/**
 * Created by benyue.liu on 2017/1/5.
 */
import * as partsApi from '../apis/partsApi';

export function listPartsRequest(suc,err) {
    return dispatch => {
        partsApi.listParts().then(({response, body}) => {
            dispatch({
                type: 'listPartsSuccess',
                partGroups: body
            });
            suc && suc();
        }).catch(error => {
            dispatch({
                type: 'setError',
                error: error,
            });
            err && err();
        });
    };
}