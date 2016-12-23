import * as apiUtility from '../utilities/apiUtility';

if (__MOCK_API__) {
  var idSeed = 1024;
}

export function register(options) {
  if (__MOCK_API__) {
    return new Promise((resolve) => {
      resolve({
        body: {
          token: 'e123asdfa32asdf'
        }
      });
    });
  }

  var requestOptions = {
    endPoint: `/register`,
    body: {"register":options},
  };
  return apiUtility.post(requestOptions);
}

export function signin(options) {
  if (__MOCK_API__) {
    return new Promise((resolve) => {
      resolve({
        body: {
          token: 'e123asdfa32asdf'
        }
      });
    });
  }

  var requestOptions = {
    endPoint: `/signin`,
    body: options
  };
  return apiUtility.post(requestOptions);
}

export function signout(token) {
  if (__MOCK_API__) {
    return new Promise((resolve) => {
      resolve({
        body: {
        }
      });
    });
  }

  var requestOptions = {
    endPoint: `/signout`,
  };
  return apiUtility.post(requestOptions);
}
