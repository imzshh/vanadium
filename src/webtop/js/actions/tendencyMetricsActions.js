/**
 * Created by jianglei on 2016/3/30.
 */
import * as tendencyApi from '../apis/tendencyMetricsApi';

export function listTendencyMetricsReqeuest(options) {
    return dispatch => {
        tendencyApi.listTendencyMetrics(options).then(({response, body}) => {
            const err = body.error;
            if (err) {
                dispatch({
                    type: 'setErrorMessage',
                    error: body.error,
                });
                return;
            }
            dispatch({
                type: 'listTendencyMetricsSuccess',
                tendencyMetrics: [body.metrics, body.statistics]
            });
        });
    };
}
