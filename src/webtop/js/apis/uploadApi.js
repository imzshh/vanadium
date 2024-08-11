/**
 * Created by benyue.liu on 2016/11/14.
 */
import * as apiUtility from '../utilities/apiUtility';

export function uploadFile(options) {
    var requestOptions = {
        endPoint: `/upload/files`,
        body: options,
    };
    return apiUtility.upload(requestOptions);
}
