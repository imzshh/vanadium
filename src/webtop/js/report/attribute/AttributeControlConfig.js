/**
 * Created by benyue.liu on 2017/5/15.
 */
export function getAttributeConfig(lang) {
    return [{
        groupName: lang.attribute,
        groupId: 5,
        disableRelate: true,
        label: lang.dataSource,
        name: 'valueSource',
        controlType: 'select',
        controlChildren: [{
            value: 'queryString',
            name: lang.urlParamsSetting
        },{
            value: 'reportAttribute',
            name: lang.reportLevelSetting
        },{
            value: 'pageAttribute',
            name: lang.pageLevelSetting
        }],
        value: 'pageAttribute'
    },{
        groupName: lang.attribute,
        groupId: 5,
        disableRelate: true,
        label: lang.valueType,
        name: 'controlType',
        controlType: 'select',
        controlChildren: [{
            value: 'number',
            name: lang.number
        },{
            value: 'string',
            name: lang.string
        }],
        value: 'string'
    },{
        groupName: lang.attribute,
        groupId: 5,
        disableRelate: true,
        label: lang.relatedField,
        name: 'sourceFieldName',
        controlType: 'select',
        controlChildren: [{
            value: 'number',
            name: lang.number
        },{
            value: 'string',
            name: lang.string
        }],
        value: 'string'
    },{
        groupName: lang.size,
        groupId: 1,
        label: lang.top,
        name: 'top',
        controlType: 'number',
        valueSource: 'specified',
        value: 0
    },{
        groupName: lang.size,
        groupId: 1,
        label: lang.left,
        name: 'left',
        controlType: 'number',
        valueSource: 'specified',
        value: 0
    },{
        groupName: lang.size,
        groupId: 1,
        label: lang.height,
        name: 'height',
        controlType: 'number',
        valueSource: 'specified',
        value: 30
    },{
        groupName: lang.size,
        groupId: 1,
        label: lang.width,
        name: 'width',
        controlType: 'number',
        valueSource: 'specified',
        value: 200
    },{
        groupName: lang.text,
        groupId: 2,
        label: lang.color,
        name: 'fontColor',
        controlType: 'color',
        valueSource: 'specified',
        value: [0,0,0]
    },{
        groupName: lang.text,
        groupId: 2,
        label: lang.fontFamily,
        name: 'fontFamily',
        controlType: 'fontFamilySelect',
        valueSource: 'specified',
        value: 'normal'
    },{
        groupName: lang.text,
        groupId: 2,
        label: lang.fontSize,
        name: 'fontSize',
        controlType: 'fontSizeSelect',
        valueSource: 'specified',
        value: 12
    },{
        groupName: lang.text,
        groupId: 2,
        label: lang.weight,
        name: 'fontWeightChecked',
        controlType: 'checkbox',
        valueSource: 'specified',
        value: false
    },{
        groupName: lang.text,
        groupId: 2,
        label: lang.italic,
        name: 'fontItalicChecked',
        controlType: 'checkbox',
        valueSource: 'specified',
        value: false
    },{
        groupName: lang.text,
        groupId: 2,
        label: lang.deleteLine,
        name: 'deleteLineChecked',
        controlType: 'checkbox',
        valueSource: 'specified',
        value: false
    },{
        groupName: lang.text,
        groupId: 2,
        label: lang.underline,
        name: 'underlineChecked',
        controlType: 'checkbox',
        valueSource: 'specified',
        value: false
    },{
        name: 'text',
        value: ''
    }];
}