/**
 * Created by jianglei on 2016/4/27.
 */

import * as modelApi from '../apis/modelApi'
export function getModelRequst(modelId) {
    return dispatch => {
        modelApi.GetModelById(modelId).then(({response, body}) => {
                const err = body.error;
                dispatch({
                    type: 'getModelSuccess',
                    model: body.model
                });
            }
        ).catch(error => {
            dispatch({
                type: 'setError',
                error: error,
            });
        });
    };
}