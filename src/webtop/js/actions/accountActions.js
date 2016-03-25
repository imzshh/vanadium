import * as accountApi from '../apis/accountApi';
import * as webtopUtility from '../utilities/webtopUtility';

export function signinRequest(options, callback) {
  return dispatch => {
    accountApi.signin(options).then(({response, body}) => {
      const err = body.error;
      if (err) {
        dispatch({
          type: 'setErrorMessage',
          error: body.error,
        });
        callback(err);
        return;
      }

      webtopUtility.setAccessToken(body.accessToken);
      dispatch({
        type: 'signinSuccess',
      });
      callback();
    });
  };
}

export function signoutRequest(callback) {
  return dispatch => {
    const token = webtopUtility.getAccessToken();
    accountApi.signout(token).then(({response, body}) => {
      const err = body.error;
      if (err) {
        dispatch({
          type: 'setErrorMessage',
          error: body.error,
        });
        callback(err);
        return;
      }

      webtopUtility.clearAccessToken();
      dispatch({
        type: 'signoutSuccess',
      });
      callback();
    });
  };
}

