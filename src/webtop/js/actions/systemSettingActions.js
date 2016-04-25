/**
 * Created by benyue.liu on 2016/4/19.
 */
import * as systemSetApi from '../apis/systemSettingApi';

export function listSystemSettingRequest() {
    return dispatch => {
        systemSetApi.listSystemSetting().then(({response, body}) => {
                const err = body.error;
                if (err) {
                    dispatch({
                        type: 'setErrorMessage',
                        error: body.error
                    });
                    return;
                }
                dispatch({
                    type: 'listSystemSettingSuccess',
                    systemSettings: body.systemSettings
                });
            }
        );
    };
}

export function systemSettingFormSubmitRequest(options) {
    return dispatch => {
        systemSetApi.sysSetFormSubmit({systemSettings: options}).then(({response, body}) => {
            console.log(123);
        }).catch(err=> {
            console.log(err);
        });
    }
}
