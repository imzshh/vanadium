import * as apiUtility from '../utilities/apiUtility';

if (__MOCK_API__) {
    var idSeed = 1024;
}

export function activateAccount(options) {
    var requestOptions = {
        endPoint: `/activateAccount`,
        body: options,
    };
    return apiUtility.post(requestOptions);
}

export function invitation(options) {
    var requestOptions = {
        endPoint: `/invitations`,
        body: options,
    };
    return apiUtility.post(requestOptions);
}

export function getInvitationInformation(options) {
    var requestOptions = {
        endPoint: `/invitationInformation`,
        body: options,
    };
    return apiUtility.get(requestOptions);
}

export function signup(options) {
    var requestOptions = {
        endPoint: `/signup`,
        body: { signup: options },
    };
    return apiUtility.post(requestOptions);
}

export function resetPassword(options) {
    var requestOptions = {
        endPoint: `/resetPassword`,
        body: options,
    };
    return apiUtility.post(requestOptions);
}

export function retrievePassword(options) {
    var requestOptions = {
        endPoint: `/retrievePassword`,
        body: options,
    };
    return apiUtility.post(requestOptions);
}

export function signin(options) {
    var requestOptions = {
        endPoint: `/signin`,
        body: options,
    };
    return apiUtility.post(requestOptions);
}

export function signout(token) {
    var requestOptions = {
        endPoint: `/signout`,
    };
    return apiUtility.post(requestOptions);
}
