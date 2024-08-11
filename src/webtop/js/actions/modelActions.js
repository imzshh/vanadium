/**
 * Created by jianglei on 2016/4/27.
 */

import * as modelApi from '../apis/modelApi';
import * as objectUtility from '../utilities/objectUtility';

export function getModelDetailRequest(option, callback) {
    return (dispatch) => {
        modelApi
            .getModelDetail(option)
            .then(({ response, body }) => {
                body.model.dimensions = objectUtility.tableToObjectArray(body.model.dimensions);
                const err = body.error;
                dispatch({
                    type: 'getModelDetailSuccess',
                    model: body.model,
                });
                callback && callback(null, body.model);
            })
            .catch((error) => {
                dispatch({
                    type: 'setError',
                    error: error,
                });
                callback && callback(error);
            });
    };
}
