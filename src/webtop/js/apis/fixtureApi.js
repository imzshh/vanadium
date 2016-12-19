/**
 * Created by benyue.liu on 2016/12/6.
 */
import * as apiUtility from '../utilities/apiUtility';

if (__MOCK_API__) {
    var idSeed = 1024;
}

export function listFixtures(stationId) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {
                    fixtures: []
                }
            });
        });
    }

    var requestOptions = {
        endPoint: `/dcas/stations/${stationId}/fixtures`
    };
    return apiUtility.get(requestOptions);
}

export function createFixture(options) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {
                    fixture: {}
                }
            });
        });
    }

    var requestOptions = {
        endPoint: `/dcas/fixtures`,
        body: options
    };
    return apiUtility.post(requestOptions);
}

export function editFixture(options) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {
                    fixture: {}
                }
            });
        });
    }

    var requestOptions = {
        endPoint: `/dcas/fixtures/${options.fixtureId}`,
        body: options
    };
    return apiUtility.post(requestOptions);
}

export function deleteFixture(fixtureId) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {
                }
            });
        });
    }

    var requestOptions = {
        endPoint: `/dcas/fixtures/${fixtureId}`
    };
    return apiUtility.del(requestOptions);
}