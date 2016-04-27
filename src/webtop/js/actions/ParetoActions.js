/**
 * Created by jianglei on 2016/4/27.
 */
import * as paretoApi from '../apis/paretoApi';
export function GetParetoDataRequest(options) {
    return dispatch => {
        paretoApi.getParetoData(options).then(({response, body}) => {
            const err = body.error;
            dispatch({
                type: 'getParetoDataSuccess',
                paretoData: [],
            });
        }).catch(error => {
            dispatch({
                type: 'setError',
                error: error,
            });
        });
    };
}