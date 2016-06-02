/**
 * Created by benyue.liu on 2016/6/1.
 */
import * as apiUtility from '../utilities/apiUtility';

if (__MOCK_API__) {
    var idSeed = 1024;
}

export function getControlChartsData(options) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {
                    controlCharts : []
                }
            });
        });
    }
    var requestOptions = {
        endPoint: `/dcas/controlCharts`,
        body: options
    };
    return apiUtility.get(requestOptions);
}