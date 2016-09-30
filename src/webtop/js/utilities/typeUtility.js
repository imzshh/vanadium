export function isArray(obj) {
    return obj instanceof Array;
}

export function isFunction(obj) {
    return typeof obj === 'function';
}

export function isNumber(obj) {
    return typeof obj === 'number';
}

export function isString(obj) {
    return typeof obj === 'string';
}

export function isUndefined(obj) {
    return typeof obj === 'undefined';
}

export function isObject(obj) {
    return typeof obj === 'object';
}

export function getFunctionName(fn) {
    if (fn.name) {
        return fn.name;
    }

    let ret = fn.toString();
    ret = ret.substr('function '.length);
    ret = ret.substr(0, ret.indexOf('('));
    return ret;
}