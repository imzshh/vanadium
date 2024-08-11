/**
 * Created by xingxing.wu on 2016/7/6.
 */
import * as cyclesApi from '../apis/cyclesApi';

export function sampleRecodingRequest(options, callback) {
    return (dispatch) => {
        cyclesApi
            .cycleRecoding(options)
            .then(({ response, body }) => {
                // dispatch({
                //     type: 'sampleRecordingSuccess'
                // });
                callback();
            })
            .catch((error) => {
                dispatch({
                    type: 'setError',
                    error: error,
                });
                callback(error);
            });
    };
}
