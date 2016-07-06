/**
 * Created by xingxing.wu on 2016/7/6.
 */
import * as sampleApi from "../apis/sampleManagementApi";

export function sampleRecodingRequest(options, callback){
    return dispatch => {
        sampleApi.sampleRecoding(options).then(({response, body}) => {
            // dispatch({
            //     type: 'sampleRecordingSuccess'
            // });
            callback();
        }).catch(error => {
            dispatch({
                type: 'setError',
                error: error
            });
            callback(error);
        });
    }
}
