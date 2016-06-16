/**
 * Created by Administrator on 2016/6/12 0012.
 */
import * as apiUtility from '../utilities/apiUtility';

if (__MOCK_API__) {
    var idSeed = 1024;
}

export function listAlarmEvents(options) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {
                    alarmEvents : [],
                    totalCount: null,
                    pageNum: null,
                    pageSize: null
                }
            });
        });
    }
    var requestOptions = {
        endPoint: `/dcas/models/${options.modelId}/alarmEvents`,
        body: options
    };
    return apiUtility.get(requestOptions);
}