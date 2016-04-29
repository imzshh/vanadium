import * as apiUtility from '../utilities/apiUtility.js';

export function getCurrentUser() {
  var requestOptions = {
    endPoint: "/currentUser"
  };
  return apiUtility.get(requestOptions);
}
