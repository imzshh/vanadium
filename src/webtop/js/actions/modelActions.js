/**
 * Created by jianglei on 2016/4/27.
 */

import * as modelApi from '../apis/modelApi'

export function getModelDetailRequest(option,callback) {
    return dispatch => {
        modelApi.getModelDetail(option).then(({response, body}) => {
                const err = body.error;
                dispatch({
                    type: 'getModelDetailSuccess',
                    model: body.model
                });
                callback && callback(null,body.model);
            }
        ).catch(error => {
            dispatch({
                type: 'setError',
                error: error,
            });
            callback && callback(error);
        });
    };
}