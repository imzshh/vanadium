import * as apiUtility from '../utilities/apiUtility.js';

export function getCurrentUser() {
  var requestOptions = {
    endPoint: "/userProfile"
  };
  return apiUtility.get(requestOptions);
}
