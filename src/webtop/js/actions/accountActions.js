import * as accountApi from '../apis/accountApi';
import * as webtopUtility from '../utilities/webtopUtility';

export function signinRequest(options, callback) {
    return dispatch => {
        accountApi.signin(options).then(({response, body}) => {
            webtopUtility.setAccessToken(body.accessToken);
            dispatch({
                type: 'signinSuccess',
            });
            callback();
        }).catch(error => {
            dispatch({
                type: 'setError',
                error: error,
            });
            callback(err);
        });
    };
}

export function signoutRequest(callback) {
    return dispatch => {
        const token = webtopUtility.getAccessToken();
        accountApi.signout(token).then(({response, body}) => {
            webtopUtility.clearAccessToken();
            dispatch({
                type: 'signoutSuccess',
            });
            callback();
        }).catch(error => {
            dispatch({
                type: 'setError',
                error: error,
            });
            callback(err);
        });
    };
}

