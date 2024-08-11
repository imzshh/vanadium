/**
 * Created by jianglei on 2016/3/30.
 */
import * as metricSetApi from '../apis/metricSetApi';

export function listMetricsRequest(options) {
    return (dispatch) => {
        metricSetApi
            .getMetricSet(options)
            .then(({ response, body }) => {
                dispatch({
                    type: 'listMetricsSuccess',
                    metrics: body.metricSet,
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
