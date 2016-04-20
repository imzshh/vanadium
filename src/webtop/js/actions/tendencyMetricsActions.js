/**
 * Created by jianglei on 2016/3/30.
 */
import * as tendencyApi from '../apis/tendencyMetricsApi';

export function listTendencyMetricsReqeuest(options) {
    return dispatch => {
        tendencyApi.listTendencyMetrics(options).then(({response, body}) => {
            dispatch({
                type: 'listTendencyMetricsSuccess',
                tendencyMetrics: [body.metrics, body.statistics]
            });
        }).catch(error => {
            dispatch({
                type: 'setError',
                error: error,
            });
        });
    };
}
