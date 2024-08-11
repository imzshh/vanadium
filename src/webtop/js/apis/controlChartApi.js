/**
 * Created by benyue.liu on 2016/6/1.
 */
import * as apiUtility from '../utilities/apiUtility';

export function getControlChartsData(options) {
    var requestOptions = {
        endPoint: `/dcas/controlCharts`,
        body: options,
    };
    return apiUtility.get(requestOptions);
}
