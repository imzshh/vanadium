/**
 * Created by Administrator on 2016-7-25.
 */
import * as apiUtility from '../utilities/apiUtility';

if (__MOCK_API__) {
    var idSeed = 1024;
}

export function listProductStationGroups() {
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
        endPoint: `/dcas/catalogs/station`
    };
    return apiUtility.get(requestOptions);
}

export function listProductStations() {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {
                    stations: []
                }
            });
        });
    }

    var requestOptions = {
        endPoint: `/dcas/stations`
    };
    return apiUtility.get(requestOptions);
}

export function createProductStation(options) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {
                    station: {}
                }
            });
        });
    }

    var requestOptions = {
        endPoint: `/dcas/stations`,
        body: options
    };
    return apiUtility.post(requestOptions);
}

export function editProductStation(options) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {
                    station: {}
                }
            });
        });
    }

    var requestOptions = {
        endPoint: `/dcas/stations/${options.stationId}`,
        body: options
    };
    return apiUtility.post(requestOptions);
}

export function deleteProductStation(stationId) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {
                }
            });
        });
    }

    var requestOptions = {
        endPoint: `/dcas/stations/${stationId}`
    };
    return apiUtility.del(requestOptions);
}




