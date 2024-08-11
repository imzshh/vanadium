// import Promise from 'bluebird';
import * as httpUtility from './httpUtility';
import * as webtopUtility from './webtopUtility';

export function getParams() {
    const url = location.href;
    const theRequest = {};
    if (url.indexOf('?') != -1) {
        const str = url.split('?');
        const nameValuePairs = str[1].split('&');
        for (let i = 0; i < nameValuePairs.length; i++) {
            let nameValueParts = nameValuePairs[i].split('=');
            if (nameValueParts[0] != '_k') {
                theRequest[decodeURIComponent(nameValueParts[0])] = decodeURIComponent(nameValueParts[1]);
            }
        }
    }
    return theRequest;
}

export function getSearch(changeParams = {}) {
    const params = Object.assign({}, getParams(), changeParams);
    let search = '';
    Object.keys(params).forEach((key, index) => {
        if (index == 0) {
            search = `?${key}=${params[key]}`;
        } else {
            search = `${search}&${key}=${params[key]}`;
        }
    });
    return search;
}

var tokenValue;

function doApiRequest(options) {
    var method = options.method;
    var requestOptions = {
        url: options.url,
        params: options.params,
        data: options.data || {},
    };
    const params = getParams();
    if (params['v_access_token']) {
        tokenValue = params['v_access_token'];
    }

    return new Promise(function (resolve, reject) {
        if (!requestOptions.headers) {
            requestOptions.headers = {};
        }

        if (tokenValue) {
            requestOptions.headers['x-access-token'] = tokenValue;
        }

        httpUtility[method](requestOptions)
            .then(function (response) {
                var responseBody = response.body;
                var responseStatus = responseBody.responseStatus;
                var error;
                if (responseStatus) {
                    error = new Error(responseStatus.message);
                    error.errorCode = responseStatus.errorCode;
                    error.statusCode = response.statusCode;
                    error.serverStackTrace = response.stackTrace;
                } else if (response.statusCode < 200 || response.statusCode >= 400) {
                    error = new Error('Api error.');
                    error.statusCode = response.statusCode;
                    error.responseBody = responseBody;
                }

                if (error) {
                    reject(error);
                } else {
                    resolve(response);
                }
            })
            .catch(function (error) {
                console.error(error);
                reject(error);
            });
    });
}

function apiOptionToRequestOption(method, options) {
    return {
        method: method,
        url: webtopUtility.apiPath + options.endPoint,
        params: options.params,
        data: options.body,
    };
}

export function get(options) {
    var requestOptions = apiOptionToRequestOption('get', options);
    return doApiRequest(requestOptions);
}

export function post(options) {
    var requestOptions = apiOptionToRequestOption('post', options);
    return doApiRequest(requestOptions);
}

export function put(options) {
    var requestOptions = apiOptionToRequestOption('put', options);
    return doApiRequest(requestOptions);
}

export function del(options) {
    var requestOptions = apiOptionToRequestOption('del', options);
    return doApiRequest(requestOptions);
}

export function upload(options) {
    var requestOptions = {
        method: 'upload',
        url: options.endPoint,
        data: options.body,
    };
    return doApiRequest(requestOptions);
}
