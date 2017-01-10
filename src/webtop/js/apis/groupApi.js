import * as apiUtility from '../utilities/apiUtility';

export function listGroups(options) {
  var requestOptions = {
    endPoint: `/dcas/groups`,
  };
  return apiUtility.get(requestOptions);
}
