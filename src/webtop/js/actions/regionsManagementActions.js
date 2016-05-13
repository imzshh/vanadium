/**
 * Created by benyue.liu on 2016/5/10.
 */
import * as regionsApi from "../apis/regionsManagementApi";

export function regionsListRequest(options){
    return dispatch => {
        regionsApi.listRegions(options).then(({response, body}) => {
                const err = body.error;
                if (err) {
                    dispatch({
                        type: 'setErrorMessage',
                        error: body.error
                    });
                    return;
                }
                dispatch({
                    type: 'regionsListReqSuccess',
                    regionsList: body.regions
                });
            }
        );
    }
}