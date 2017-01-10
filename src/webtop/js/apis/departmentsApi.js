/**
 * Created by benyue.liu on 2016/4/27.
 */
import * as apiUtility from '../utilities/apiUtility';

export function listDepartments() {
    var requestOptions = {
        endPoint: `/departments`
    };
    return apiUtility.get(requestOptions);
}

export function addDepartment(options) {
    var requestOptions = {
        endPoint: `/departments`,
        body: {department: options}
    };
    return apiUtility.post(requestOptions);
}

export function editDepartment(options) {
    var requestOptions = {
        endPoint: `/departments/${options.id}`,
        body: {department: options}
    };
    return apiUtility.post(requestOptions);
}

export function delDepartment(id) {
    var requestOptions = {
        endPoint: `/departments/${id}`
    };
    return apiUtility.del(requestOptions);
}