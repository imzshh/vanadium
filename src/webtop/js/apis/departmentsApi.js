/**
 * Created by benyue.liu on 2016/4/27.
 */
import * as apiUtility from '../utilities/apiUtility';

if (__MOCK_API__) {
    var idSeed = 1024;
}

export function listDepartments() {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {
                    departments: []
                }
            });
        });
    }
    var requestOptions = {
        endPoint: `/departments`
    };
    return apiUtility.get(requestOptions);
}

export function addDepartment(options) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {}
            });
        });
    }
    var requestOptions = {
        endPoint: `/departments`,
        body: {department: options}
    };
    return apiUtility.post(requestOptions);
}

export function editDepartment(options) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {}
            });
        });
    }
    var requestOptions = {
        endPoint: `/department/${options.departmentId}}`,
        body: {department: options}
    };
    return apiUtility.post(requestOptions);
}

export function delDepartment(id) {
    if (__MOCK_API__) {
        return new Promise((resolve) => {
            resolve({
                body: {}
            });
        });
    }
    var requestOptions = {
        endPoint: `/department/${id}`
    };
    return apiUtility.del(requestOptions);
}