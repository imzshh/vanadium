/**
 * Created by benyue.liu on 2017/4/27.
 */
import * as dimensionsApi from '../apis/dimensionsApi';

export function detailsDimensionRequest(dimensionId) {
    return dispatch => {
        dimensionsApi.detailsDimension(dimensionId).then(({response,body}) => {
            dispatch({
                type: 'detailsDimensionSuccess',
                dimension: body.dimension
            });
        }).catch(error => {
            dispatch({
                type: 'setError',
                error: error,
            });
        });
    };
}