import * as apiUtility from '../utilities/apiUtility.js';

if (__MOCK_API__) {
  var idSeed = 1024;
}

export function getCurrentUser() {
  var requestOptions = {
      endPoint: "/userProfile"
  };
  return apiUtility.get(requestOptions);
}

export function setCurrentUser(options) {
  if (__MOCK_API__) {
      return new Promise((resolve) => {
          resolve({
              body: {}
          });
      });
  }
  var requestOptions = {
      endPoint: `/userProfile`,
      body: options
  };
  return apiUtility.post(requestOptions);
}
