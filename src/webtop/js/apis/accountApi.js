import * as apiUtility from '../utilities/apiUtility';

if (__MOCK_API__) {
  var idSeed = 1024;
}


export function register(options) {
  var requestOptions = {
    endPoint: `/register`,
    body: {"register":options},
  };
  return apiUtility.post(requestOptions);
}


export function resetPassword(options) {
  var requestOptions = {
    endPoint: `/resetPassword`,
    body: options
  };
  return apiUtility.get(requestOptions);
}


export function findPassword(options) {
    var requestOptions = {
        endPoint: `/findPassword`,
        body: options
    };
    return apiUtility.post(requestOptions);
}


export function signin(options) {
  var requestOptions = {
    endPoint: `/signin`,
    body: options
  };
  return apiUtility.post(requestOptions);
}


export function signout(token) {
  var requestOptions = {
    endPoint: `/signout`,
  };
  return apiUtility.post(requestOptions);
}
