import * as accountApi from '../apis/accountApi';
import * as webtopUtility from '../utilities/webtopUtility';

export function activateAccountRequest(options, callback) {
    return (dispatch) => {
        accountApi
            .activateAccount(options)
            .then(({ response, body }) => {
                webtopUtility.setAccessToken(body.accessToken);

                let appState = {},
                    currentUser = body.user;
                if (currentUser && currentUser.id) {
                    appState.currentUser = currentUser;
                }

                dispatch({
                    type: 'changeAppState',
                    state: appState,
                });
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

export function signupRequest(options, callback) {
    return (dispatch) => {
        accountApi
            .signup(options)
            .then(({ response, body }) => {
                webtopUtility.setAccessToken(body.accessToken, body.expiresInDays);

                let appState = {},
                    currentUser = body.user;
                if (currentUser && currentUser.id) {
                    appState.currentUser = currentUser;
                }

                dispatch({
                    type: 'changeAppState',
                    state: appState,
                });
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

export function signinRequest(options, callback) {
    return (dispatch) => {
        accountApi
            .signin(options)
            .then(({ response, body }) => {
                webtopUtility.setAccessToken(body.accessToken, body.expiresInDays);
                // dispatch({
                //     type: 'changeAppState',
                //     state: {currentUser: body.user}
                // });
                let appState = {},
                    currentUser = body.user;
                if (currentUser && currentUser.id) {
                    appState.currentUser = currentUser;
                }

                dispatch({
                    type: 'changeAppState',
                    state: appState,
                });
                callback && callback();
            })
            .catch((error) => {
                dispatch({
                    type: 'setError',
                    error: error,
                });
                callback && callback(error);
            });
    };
}

export function signoutRequest(callback) {
    return (dispatch) => {
        const token = webtopUtility.getAccessToken();
        accountApi
            .signout(token)
            .then(({ response, body }) => {
                webtopUtility.clearAccessToken();
                dispatch({
                    type: 'changeAppState',
                    state: { currentUser: null, appLoaded: false },
                });

                dispatch({ type: 'signoutSuccess' });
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
