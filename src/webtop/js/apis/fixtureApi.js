/**
 * Created by benyue.liu on 2016/12/6.
 */
import * as apiUtility from '../utilities/apiUtility';

export function listFixtures(stationId) {
    var requestOptions = {
        endPoint: `/dcas/stations/${stationId}/fixtures`,
    };
    return apiUtility.get(requestOptions);
}

export function createFixture(options) {
    var requestOptions = {
        endPoint: `/dcas/fixtures`,
        body: options,
    };
    return apiUtility.post(requestOptions);
}

export function editFixture(options) {
    var requestOptions = {
        endPoint: `/dcas/fixtures/${options.fixtureId}`,
        body: options,
    };
    return apiUtility.post(requestOptions);
}

export function deleteFixture(fixtureId) {
    var requestOptions = {
        endPoint: `/dcas/fixtures/${fixtureId}`,
    };
    return apiUtility.del(requestOptions);
}
