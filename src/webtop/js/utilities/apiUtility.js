// import Promise from 'bluebird';
import * as httpUtility from './httpUtility';
import * as webtopUtility from './webtopUtility';

function getParams() {
    const url = location.href;
    const theRequest = {};
    if (url.indexOf("?") != -1) {
        const str = url.split('?');
        const strs = str[1].split("&");
        for(let i = 0; i < strs.length; i ++) {
            if(strs[i].split("=")[0] != '_k'){
                theRequest[strs[i].split("=")[0]] = (strs[i].split("=")[1]);
            }
        }
    }
    return theRequest;
}

var tokenValue;

function doApiRequest(method, path, data) {
    var requestOptions = {
        url: webtopUtility.apiPath + path,
        data: data || {}
    };
    const params = getParams();
    if(params['v_access_token']){
        tokenValue = params['v_access_token'];
    }

    return new Promise(function (resolve, reject) {
        if (!requestOptions.headers) {
            requestOptions.headers = {};
        }

        if(tokenValue){
            requestOptions.headers['x-access-token'] = tokenValue;
        }
        console.log('router.url',JSON.stringify(requestOptions));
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
                    error = new Error("Api error.");
                    error.statusCode = response.statusCode;
                    error.responseBody = responseBody;
                }

                if (error) {
                    reject(error);
                }
                else {
                    resolve(response);
                }
            })
            .catch(function (error) {
                console.error(error);
                reject(error);
            });
    });
}

export function get(options) {
    var requestOptions = {
        url: webtopUtility.apiPath + options.endPoint,
        data: options.body
    };

    return doApiRequest('get', options.endPoint, options.body);
    //return httpUtility.get(requestOptions);
}

export function post(options) {
    var requestOptions = {
        url: webtopUtility.apiPath + options.endPoint,
        data: options.body
    };

    return doApiRequest('post', options.endPoint, options.body);
    //return httpUtility.post(requestOptions);
}

export function put(options) {
    var requestOptions = {
        url: webtopUtility.apiPath + options.endPoint,
        data: options.body
    };

    return doApiRequest('put', options.endPoint, options.body);
    //return httpUtility.put(requestOptions);
}

export function del(options) {
    var requestOptions = {
        url: webtopUtility.apiPath + options.endPoint,
        data: options.body
    };

    return doApiRequest('del', options.endPoint, options.body);
    //return httpUtility.del(requestOptions);
}
