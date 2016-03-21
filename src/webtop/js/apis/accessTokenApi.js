import * as apiUtility from '../utilities/apiUtility';

if (__MOCK_API__) {
  var idSeed = 1024;
}

export function createAccessToken(options) {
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
    endPoint: `/access_tokens`,
    body: options
  };
  return apiUtility.post(requestOptions);
}

export function deleteAccessToken(token) {
  if (__MOCK_API__) {
    return new Promise((resolve) => {
      resolve({
        body: {
        }
      });
    });
  }

  var requestOptions = {
    endPoint: `/access_tokens/${token}`,
  };
  return apiUtility.del(requestOptions);
}
