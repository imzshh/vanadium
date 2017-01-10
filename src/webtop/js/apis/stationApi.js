/**
 * Created by Administrator on 2016-7-25.
 */
import * as apiUtility from '../utilities/apiUtility';

export function listProductStationGroups() {
    var requestOptions = {
        endPoint: `/dcas/catalogs/station`
    };
    return apiUtility.get(requestOptions);
}

export function listProductStations() {
    var requestOptions = {
        endPoint: `/dcas/stations`
    };
    return apiUtility.get(requestOptions);
}

export function createProductStation(options) {
    var requestOptions = {
        endPoint: `/dcas/station`,
        body: options
    };
    return apiUtility.post(requestOptions);
}

export function editProductStation(options) {
    var requestOptions = {
        endPoint: `/dcas/station/${options.stationId}`,
        body: options
    };
    return apiUtility.post(requestOptions);
}

export function deleteProductStation(stationId) {
    var requestOptions = {
        endPoint: `/dcas/station/${stationId}`
    };
    return apiUtility.del(requestOptions);
}




