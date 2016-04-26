/**
 * Created by benyue.liu on 2016/4/20.
 */
import * as apiUtility from '../utilities/apiUtility';

if (__MOCK_API__) {
    var idSeed = 1024;
}

export function listNavBar() {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {
                    navBars: []
                }
            });
        });
    }
    var requestOptions = {
        endPoint: `/nav_bars`
    };
    return apiUtility.get(requestOptions);
}