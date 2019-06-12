/**
 * Created by benyue.liu on 2016/5/10.
 */
import * as devicesApi from "../apis/devicesApi";

export function devicesListRequest(options){
    return dispatch => {
        devicesApi.listDevices(options).then(({response, body}) => {
                const err = body.error;
                if (err) {
                    dispatch({
                        type: 'setErrorMessage',
                        error: body.error
                    });
                    return;
                }
                dispatch({
                    type: 'devicesListReqSuccess',
                    devicesList: body.devices
                });
            }
        );
    }
}