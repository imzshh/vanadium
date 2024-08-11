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

export function isNull(obj) {
    return obj === null;
}

export function isNullOrUndefined(obj) {
    return obj === null || typeof obj === 'undefined';
}

export function isObject(obj) {
    const getType = Object.prototype.toString;
    const type = getType.call(obj);
    return type == '[object Object]';
}

export function isNormalObject(obj) {
    return typeof obj === 'object';
}

export function isEqualObject(obj1, obj2) {
    let isEqual = true;
    if (isObject(obj1) && isObject(obj2)) {
        const objKeys1 = Object.keys(obj1);
        const objKeys2 = Object.keys(obj2);
        if (objKeys1.length == objKeys2.length) {
            objKeys1.forEach((key1) => {
                if (obj1[key1] != obj2[key1]) {
                    isEqual = false;
                }
            });
        } else {
            isEqual = false;
        }
    } else {
        isEqual = obj1 == obj2;
    }
    return isEqual;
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
