import * as typeUtility from './typeUtility';

function EnumType(items) {
    var enumType = function (value) {
        this.enumType = enumType;
    };

    enumType.items = [];
    enumType.mapByName = {};
    enumType.mapByValue = {};

    enumType.addItem = addItem;
    enumType.getValue = getValue;
    enumType.getName = getName;
    enumType.getItemByValue = getItemByValue;
    enumType.getItems = getItems;

    if (typeUtility.isArray(items)) {
        items.forEach((item) => {
            enumType.addItem(item);
        });
    }

    return enumType;
}

function addItem(item) {
    this.items.push(item);
    this.mapByName[item.name] = item;
    this.mapByValue[item.value] = item;
}

function getName(value) {
    var item = this.mapByValue[value];

    if (!item) {
        return null;
    }

    return item.name;
}

function getValue(name) {
    var item = this.mapByName[name];

    if (!item) {
        return null;
    }

    return item.name;
}

function getItemByValue(value) {
    return this.mapByValue[value];
}

function getItems() {
    return this.items;
}

export default EnumType;
