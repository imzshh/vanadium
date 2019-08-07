/**
 * Created by jianglei on 2019/7/2.
 */
import * as outputApi from "../apis/outputApi";

export function targetListRequest(callback){
    return dispatch => {
        outputApi.ListTargets().then(({response, body}) => {
                const err = body.error;
                if (err) {
                    dispatch({
                        type: 'setErrorMessage',
                        error: body.error
                    });
                    callback && callback(err);
                    return;
                }
                dispatch({
                    type: 'targetListReqSuccess',
                    targetsList: body.targets
                });
                callback && callback(null,body.targets);
            }
        );
    }
}