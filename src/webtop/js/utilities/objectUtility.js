import * as jsonUtility from './jsonUtility';
import * as typeUtility from './typeUtility';
import uuid from 'node-uuid';
import VColor from './VColor';
import { borderColor, textFontColor, textBackGroundColor, lineColor } from '../report/_reportVariables';

export function getValue(obj, fieldName, noSetValue) {
    var val = null;
    if (typeUtility.isFunction(obj.get)) {
        val = obj.get(fieldName, noSetValue);
    } else {
        if (obj.hasOwnProperty(fieldName)) {
            val = obj[fieldName];
        } else {
            val = noSetValue;
        }
    }

    if (val && val.toJS) {
        return val.toJS();
    }
    return val;
}

export function getListItemById(list, id) {
    for (var i = 0; i < list.length; i++) {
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
        throw new TypeError('target can not be null.');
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

        if (typeUtility.isUndefined(value) || value === null) {
            continue;
        }

        if (value.constructor === Date) {
            value = formatDate(value);
        }
        result += encodeURIComponent(key) + '=' + encodeURIComponent(value);
    }

    return result;
}

function formatDate(date) {
    let obj = {
        y: date.getFullYear(),
        M: date.getMonth() + 1 < 10 ? '0' + (date.getMonth() + 1) : date.getMonth() + 1,
        d: date.getDate() < 10 ? '0' + date.getDate() : date.getDate(),
        h: date.getHours() < 10 ? '0' + date.getHours() : date.getHours(),
        m: date.getMinutes() < 10 ? '0' + date.getMinutes() : date.getMinutes(),
        s: date.getSeconds() < 10 ? '0' + date.getSeconds() : date.getSeconds(),
    };
    let dateString = obj.y + '-' + obj.M + '-' + obj.d + ' ' + obj.h + ':' + obj.m + ':' + obj.s;
    return dateString;
}

export function getDataType(data) {
    const getType = Object.prototype.toString;
    const type = getType.call(data);
    let dataType = 'string';
    switch (type) {
        case '[object Array]':
            dataType = 'array';
            break;
        case '[object Boolean]':
            dataType = 'boolean';
            break;
        case '[object Date]':
            dataType = 'date';
            break;
        case '[object Function]':
            dataType = 'function';
            break;
        case '[object Null]':
            dataType = 'null';
            break;
        case '[object Number]':
            dataType = 'number';
            break;
        case '[object Object]':
            dataType = 'object';
            break;
        case '[object String]':
            dataType = 'string';
            break;
        case '[object Undefined]':
            dataType = 'undefined';
            break;
    }
    return dataType;
}

export function isObject(obj) {
    const getType = Object.prototype.toString;
    const type = getType.call(obj);
    return type == '[object Object]';
}

export function isArray(array) {
    const getType = Object.prototype.toString;
    const type = getType.call(array);
    return type == '[object Array]';
}

export function isEqualObj(obj1, obj2) {
    let isEqual = true;
    if (isObject(obj1) && isObject(obj2)) {
        const keys1 = Object.keys(obj1);
        const keys2 = Object.keys(obj2);
        const len1 = keys1.length;
        const len2 = keys2.length;
        if (len1 != len2) {
            isEqual = false;
        } else if (len1) {
            keys1.forEach((key) => {
                if (!isEqual) {
                    return;
                }
                if (isObject(obj1[key]) && isObject(obj2[key])) {
                    isEqual = isEqualObj(obj1[key], obj2[key]);
                } else {
                    isEqual = obj1[key] == obj2[key];
                }
            });
        }
    } else {
        isEqual = obj1 == obj2;
    }
    return isEqual;
}

export function isEqualAttributeObj(attributeObj, attributeObj1) {
    let isEqual = true;
    if (isObject(attributeObj) && isObject(attributeObj1)) {
        Object.keys(attributeObj).forEach((key) => {
            if (!isEqual) {
                return;
            }
            const { value, valueSource, sourceFieldName } = attributeObj[key];
            const attribute1 = attributeObj1[key];
            if (!attribute1) {
                isEqual = false;
            }
            if (sourceFieldName != attribute1.sourceFieldName || valueSource != attribute1.valueSource || value != attribute1.value) {
                isEqual = false;
            }
        });
    } else {
        isEqual = attributeObj == attributeObj1;
    }
    return isEqual;
}

export function getSourceFieldValue(valueSource, sourceFieldName, attributesObj) {
    const { reportAttributes, pageAttributes, componentState, params } = attributesObj || {};
    let relationFormItems = null,
        fieldValue = '';
    if (valueSource == 'reportAttribute') {
        relationFormItems = reportAttributes;
    } else if (valueSource == 'pageAttribute') {
        relationFormItems = pageAttributes;
    }
    if (relationFormItems && sourceFieldName) {
        const item = relationFormItems[sourceFieldName];
        if (item) {
            if (!item.valueSource || item.valueSource == 'specified') {
                fieldValue = parseAttributeValue(item);
            } else if (item.valueSource == 'queryString') {
                if (componentState == 'view') {
                    fieldValue = parseAttributeValue(item);
                } else if (componentState == 'export') {
                    fieldValue = params && params[item.sourceFieldName];
                }
            } else {
                fieldValue = getSourceFieldValue(item.valueSource, item.sourceFieldName, attributesObj);
            }
        }
    }
    return fieldValue;
}

export function integratedReportComponentData(props, componentFormConfig) {
    const { component, reportAttributes, pageAttributes, componentState, params } = props || {};
    const { attributes } = component || {};
    const componentData = { reportAttributes, pageAttributes, attributes, componentState, params };
    const componentConfig = {};
    let formFieldsJson = attributes && Object.keys(attributes);
    if (componentFormConfig) {
        formFieldsJson = deepCloneArray(componentFormConfig);
    }
    formFieldsJson &&
        formFieldsJson.forEach((key) => {
            let item = attributes[key] || {};
            if (isObject(key)) {
                const attribute = attributes[key.name] || {};
                item = Object.assign({}, key || {}, attribute || {});
            }
            if (!item.valueSource || item.valueSource == 'specified') {
                componentConfig[item.name] = parseAttributeValue(item);
            } else if (item.valueSource == 'queryString') {
                if (componentState == 'view') {
                    componentConfig[item.name] = parseAttributeValue(item);
                } else if (componentState == 'export') {
                    componentConfig[item.name] = params && params[item.sourceFieldName];
                }
            } else {
                componentConfig[item.name] = getSourceFieldValue(item.valueSource, item.sourceFieldName, componentData);
            }
        });
    return componentConfig;
}

export function parseAttributeValue(item) {
    let { value, name, controlType } = item;
    if (controlType == 'color') {
        if (name == 'borderColor') {
            if (value && typeUtility.isArray(value)) {
                value = VColor.parseColorArray(value);
            } else if (!value) {
                value = borderColor;
            }
        } else if (name == 'fontColor') {
            if (value && typeUtility.isArray(value)) {
                value = VColor.parseColorArray(value);
            } else if (!value) {
                value = textFontColor;
            }
        } else if (name == 'textBackgroundColor') {
            if (value && typeUtility.isArray(value)) {
                value = VColor.parseColorArray(value);
            } else if (!value) {
                value = textBackGroundColor;
            }
        } else if (name == 'lineColor') {
            if (value && typeUtility.isArray(value)) {
                value = VColor.parseColorArray(value);
            } else if (!value) {
                value = lineColor;
            }
        }
    }
    return value;
}

export function isExistRelativeAttribute(component, valueSource) {
    if (!component) {
        return false;
    }
    const { attributes } = component || {};
    let isExistRelative = false;
    attributes &&
        attributes.forEach((item) => {
            if (item.valueSource && item.valueSource == valueSource) {
                isExistRelative = true;
            }
        });
    return isExistRelative;
}

/*---------------------------------- report data end ---------------------------------*/
export function parseReportTemplateData(detail, mastInitAttributes, pageInitAttributes) {
    const reportTpl = {};
    if (detail) {
        if (typeUtility.isString(detail)) {
            detail = jsonUtility.parse(detail);
        }
        const { pages, attributes, dataSources, mastPages, dataSet } = detail;
        reportTpl.dataSet = dataSet;
        reportTpl.attributes = parseAttributesToJson(attributes);
        reportTpl.dataSources = parseDataSourcesToJson(dataSources);

        const pageArray = [];
        if (pageInitAttributes) {
            pageArray[0] = {
                id: uuid.v1(),
                attributes: pageInitAttributes,
                components: [],
            };
        }
        pages &&
            pages.forEach((page, index) => {
                const { id } = page;
                pageArray[index] = {
                    id: id,
                    attributes: parseAttributesToJson(page.attributes),
                    components: parseComponentsToJson(page.components),
                };
            });
        reportTpl.pages = pageArray;

        const mastPageArray = [];
        if (mastInitAttributes) {
            mastPageArray[0] = {
                id: uuid.v1(),
                attributes: mastInitAttributes,
                components: [],
            };
        }
        mastPages &&
            mastPages.forEach((mastPage, index) => {
                const { id } = mastPage;
                mastPageArray[index] = {
                    id: id,
                    attributes: parseAttributesToJson(mastPage.attributes),
                    components: parseComponentsToJson(mastPage.components),
                };
            });
        reportTpl.mastPages = mastPageArray;
    }
    return reportTpl;
}

function parseAttributesToJson(attributes) {
    const attributeJson = {};
    attributes &&
        attributes.forEach((attribute) => {
            const { name } = attribute;
            attributeJson[name] = attribute;
        });
    return attributeJson;
}

function parseDataSourcesToJson(dataSources) {
    const dataSourceJson = {};
    dataSources &&
        dataSources.forEach((dataSource) => {
            const { id, type, name, attributes } = dataSource || {};
            dataSourceJson['_' + id] = {
                id,
                type,
                name,
                attributes: parseAttributesToJson(attributes),
            };
        });
    return dataSourceJson;
}

function parseComponentsToJson(components) {
    const componentList = [];
    components &&
        components.forEach((component) => {
            const { id, type, attributes } = component || {};
            componentList.push({
                id,
                type,
                attributes: parseAttributesToJson(attributes),
            });
        });
    return componentList;
}
/*---------------------------------- parse report template end ---------------------------------*/

export function deepCloneObject(obj) {
    let result = {};
    if (isObject(obj)) {
        for (let key in obj) {
            if (obj.hasOwnProperty(key)) {
                let item = obj[key];
                if (isObject(item)) {
                    item = Object.assign({}, item);
                    result[key] = deepCloneObject(item);
                } else if (isArray(item)) {
                    result[key] = deepCloneArray(item);
                } else {
                    result[key] = item;
                }
            }
        }
        return result;
    }
    return obj;
}

export function deepCloneArray(array) {
    const result = [];
    array &&
        array.forEach((item) => {
            let currentItem = item;
            if (isObject(item)) {
                currentItem = deepCloneObject(item);
            } else if (isArray(item)) {
                currentItem = deepCloneArray(item);
            }
            result.push(currentItem);
        });
    return result;
}

export function adjustReportDataSources(dataSource, dataSources) {
    let newDataSources = [];
    if (dataSources) {
        newDataSources = [].concat(dataSources);
    }
    const currentComponentDataIndex = newDataSources.findIndex((item) => item.id == dataSource.id);
    if (currentComponentDataIndex == -1) {
        newDataSources.push(dataSource);
    } else {
        newDataSources[currentComponentDataIndex] = Object.assign({}, newDataSources[currentComponentDataIndex], dataSource);
    }
    return newDataSources;
}

export function toFixed(num, precision = 2) {
    if (typeUtility.isNumber(num)) {
        !num && (num = 0);
        return num.toFixed(precision);
    } else if (typeUtility.isString(num)) {
        num = parseFloat(num);
        !num && (num = 0);
        return num.toFixed(precision);
    } else {
        num = 0;
        return num.toFixed(precision);
    }
}

export function tableToObjectArray(table) {
    if (!table) {
        return table;
    }

    if (isArray(table)) {
        return table;
    }

    var columns = table.columns;
    var array = [];
    if (table.rows) {
        table.rows.forEach(function (row) {
            var obj = {};
            columns.forEach(function (columnName, index) {
                var val = row[index];
                if (val && val.columns && val.rows) {
                    val = tableToObjectArray(val);
                }
                obj[columnName] = val;
            });
            array.push(obj);
        });
    }
    return array;
}
