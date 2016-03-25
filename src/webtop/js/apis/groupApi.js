import * as apiUtility from '../utilities/apiUtility';

if (__MOCK_API__) {
  var idSeed = 1024;
}

export function listGroups(options) {
  if (__MOCK_API__) {
    return new Promise((resolve) => {
      resolve({
        body: {
          groups: []
        }
      });
    });
  }

  var requestOptions = {
    endPoint: `/dcas/groups`,
  };
  return apiUtility.get(requestOptions);
}
