import * as typeUtility from './typeUtility';

export function getValue(obj, fieldName, noSetValue) {
    if (typeUtility.isFunction(obj.get)) {
        return obj.get(fieldName, noSetValue);
    } else {
        if (obj.hasOwnProperty(fieldName)) {
            return obj[fieldName];
        } else {
            return noSetValue;
        }
    }
}


export function getListItemById(list, id) {
    for (var i=0; i<list.length; i++) {
        if (list[i].id == id) {
            return list[i];
        }
    }

    return null;
}


export function fillForeignObject(list, foreignList, foreignFieldName, foreignObjectName) {
    if (!list || !list.length || !foreignList || !foreignList.length) {
        return;
    }

    list.forEach(function (item) {
        var foreignFieldValue = item[foreignFieldName];
        var foreignObject = getListItemById(foreignList, foreignFieldValue);
        item[foreignObjectName] = foreignObject;
    });
}

export function assign(target, source) {
    if (!target) {
        throw new TypeError("target can not be null.");
    }

    for (var i = 1; i < arguments.length; i++) {
        var source = arguments[i];
        if (!source) {
            continue;
        }

        for (var key in source) {
            if (source.hasOwnProperty(key)) {
                target[key] = source[key];
            }
        }
    }

    return target;
}

export function serializeToFormUrlencoded(obj) {
    var result = '';
    var isFirstItem = true;

    for (var key in obj) {
        if (!obj.hasOwnProperty(key)) {
            continue;
        }

        if (isFirstItem) {
            isFirstItem = false;
        } else {
            result += '&';
        }

        var value = obj[key];
        result += encodeURIComponent(key) + '=' + encodeURIComponent(value);
    }

    return result;
}