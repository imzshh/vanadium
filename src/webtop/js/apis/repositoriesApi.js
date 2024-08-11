/**
 * Created by benyue.liu on 2016/11/18.
 */
import * as apiUtility from '../utilities/apiUtility';

export function listUploadRepositories() {
    var requestOptions = {
        endPoint: `/repositories`,
    };
    return apiUtility.get(requestOptions);
}
