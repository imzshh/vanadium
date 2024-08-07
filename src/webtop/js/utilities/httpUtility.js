/**
 * Created by Fossil on 2015/1/1.
 */
// var Promise = require('bluebird');
var objectUtility = require('./objectUtility');

var requestSeed = 0;


var getXHR;
if (window.XMLHttpRequest) {
    getXHR = function () {
        return new XMLHttpRequest();
    };
} else {

    getXHR = function () {
        return new ActiveXObject('MSXML2.XmlHttp');
    };
}


var definedContentTypes = {
    text: 'text/plain',
    json: 'application/json',
    form: 'application/x-www-form-urlencoded'
};


function serializeToBody(data, dataType) {
    if (dataType === 'json') {
        return JSON.stringify(data);
    } else if (dataType === 'form') {
        return objectUtility.serializeToFormUrlencoded(data)
    }

    return data.toString();
}


function parseResponse(xhr) {
    var response = {
        statusCode: xhr.status,
        headers: parseResponseHeaders(xhr),
        body: parseBody(xhr)
    };

    return response;
}


function parseResponseHeaders(xhr) {
    var headers = {};
    var headersString = xhr.getAllResponseHeaders();
    if (!headersString) {
        return headers;
    }

    var headerLines = headersString.split('\n');
    for (var i = 0; i < headerLines.length; i++) {
        var headerLine = headerLines[i];
        var colonPosition = headerLine.indexOf(':');
        if (colonPosition === -1) {
            continue;
        }

        var name = headerLine.substring(0, colonPosition);
        var value = headerLine.substring(colonPosition + 1).trim();

        headers[name] = value;
    }

    return headers;
}


function parseBody(xhr) {
    var contentType = xhr.getResponseHeader('Content-Type') || '';

    var result;
    if (contentType.indexOf('application/json') !== -1) {
        result = JSON.parse(xhr.responseText);
    } else {
        result = xhr.responseText;
    }

    return result;
}

function doRequest(options, resolve, reject) {
    var xhr = getXHR();
    var url = options.url;
    var async = options.async !== false;

    if (!options.headers) {
        options.headers = {};
    }

    var requestMethod = options.method;

    if (options.methodOverride &&
        (options.method === 'PUT' || options.method === 'DELETE')) {
        requestMethod = 'POST';
        options.headers['X-HTTP-Method-Override'] = options.method;
    }
    if(options.method === 'UPLOAD'){
        requestMethod = 'POST';
    }

    if (url.indexOf('?') === -1) {
        url += '?';
    } else {
        url += '&';
    }
    url += 'format=json';

    // Deal with browser cache for GET request
    if (requestMethod === 'GET') {
        if (url.indexOf('?') === -1) {
            url += '?';
        } else {
            url += '&';
        }
        url += '_reqid=' + (new Date().getTime()) + (requestSeed++);
    } else if (requestMethod === 'POST') {
        options.headers['Cache-Control'] = 'no-cache';
    }

    if (options.params) {
        var queryString = objectUtility.serializeToFormUrlencoded(options.params);
        if (url.indexOf('?') === -1) {
            url += '?' + queryString;
        } else {
            url += '&' + queryString;
        }
    }

    if (requestMethod === 'GET' && options.data) {
        var queryString = objectUtility.serializeToFormUrlencoded(options.data);
        if (url.indexOf('?') === -1) {
            url += '?' + queryString;
        } else {
            url += '&' + queryString;
        }
    }

    xhr.open(requestMethod,
        url,
        async,
        options.username,
        options.password);

    var dataType = options.dataType || 'json';
    if(options.method !== 'UPLOAD'){
        xhr.setRequestHeader('content-type', definedContentTypes[dataType]);
    }

    var headers = options.headers;
    if (headers) {
        for (var key in headers) {
            if (headers.hasOwnProperty(key)) {
                xhr.setRequestHeader(key, headers[key]);
            }
        }
    }

    if (async) {
        xhr.onreadystatechange = function () {
            if (xhr.readyState !== 4) {
                return;
            }
            var response = parseResponse(xhr);
            resolve(response);
        };
    }

    if (options.method === 'GET' || !options.data) {
        xhr.send('');
    }else if(options.method === 'UPLOAD' && options.data){
        let formData = new FormData();
        for (var key in options.data) {
            formData.append(key, options.data[key]);
        }
        xhr.send(formData);
    }else {
        var body = serializeToBody(options.data, dataType);
        xhr.send(body);
    }

    if (!async) {
        var response = parseResponse(xhr);
        resolve(response);
    }
}


function generateRequestFunction(method) {
    return function (options) {
        options.method = method;
        return new Promise(function (resolve, reject) {
            doRequest(options, resolve, reject);
        });
    }
}

export const get = generateRequestFunction('GET');
export const post = generateRequestFunction('POST');
export const put = generateRequestFunction('PUT');
export const del = generateRequestFunction('DELETE');
export const upload = generateRequestFunction('UPLOAD');
