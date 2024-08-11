/**
 * Created by benyue.liu on 2017/7/19.
 */
import * as apiUtility from '../utilities/apiUtility';

export function listPlants() {
    var requestOptions = {
        endPoint: `/plants`,
    };
    return apiUtility.get(requestOptions);
}

export function createPlant(options) {
    var requestOptions = {
        endPoint: `/plants`,
        body: options,
    };
    return apiUtility.post(requestOptions);
}

export function editPlant(options) {
    var requestOptions = {
        endPoint: `/plants/${options.plantId}`,
        body: options,
    };
    return apiUtility.post(requestOptions);
}

export function deletePlant(plantId) {
    var requestOptions = {
        endPoint: `/plants/${plantId}`,
    };
    return apiUtility.del(requestOptions);
}

export function listPlantUsers(plantId) {
    var requestOptions = {
        endPoint: `/plants/${plantId}/users`,
    };
    return apiUtility.get(requestOptions);
}

export function createPlantUser(options) {
    var requestOptions = {
        endPoint: `/plants/${options.plantId}/users`,
        body: options,
    };
    return apiUtility.post(requestOptions);
}

export function deletePlantUser(options) {
    var requestOptions = {
        endPoint: `/plants/${options.plantId}/users/${options.userId}`,
    };
    return apiUtility.del(requestOptions);
}

export function listPlantQualificationReport() {
    var requestOptions = {
        endPoint: `/dcas/plantQualificationReport`,
    };
    return apiUtility.get(requestOptions);
}
