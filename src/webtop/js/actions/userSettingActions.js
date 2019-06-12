/**
 * Created by jianglei on 2016-04-29.
 */
import * as userSettingApi from '../apis/userSettingApi';

export function listUserSettingRequest() {
    return dispatch => {
        userSettingApi.listUserSettings().then(({response, body}) => {
                const err = body.error;
                if (err) {
                    dispatch({
                        type: 'setErrorMessage',
                        error: body.error
                    });
                    return;
                }
                dispatch({
                    type: 'listUserSettingSuccess',
                    userSettings: body.userSettings
                });
            }
        );
    };
}
