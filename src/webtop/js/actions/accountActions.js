import * as accessTokenApi from '../apis/accessTokenApi';
import * as webtopUtility from '../utilities/webtopUtility';

export function signinRequest(options, callback) {
  return dispatch => {
    accessTokenApi.createAccessToken(options).then(({response, body}) => {
      const err = body.error;
      if (err) {
        dispatch({
          type: 'setErrorMessage',
          error: body.error,
        });
        callback(err);
        return;
      }

      webtopUtility.setAccessToken(body.token);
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
    accessTokenApi.deleteAccessToken(token).then(({response, body}) => {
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

