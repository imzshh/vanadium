/**
 * Created by idas on 2016/8/1.
 */
import * as apiUtility from '../utilities/apiUtility';

export function getFixtureSummaries(options) {
    var requestOptions = {
        endPoint: `/dcas/fixtureSummaries`,
        body: options,
    };
    return apiUtility.get(requestOptions);
}
