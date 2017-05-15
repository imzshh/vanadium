/**
 * Created by benyue.liu on 2017/5/15.
 */
export function getAttributeConfig(lang) {
    return [{
        groupName: lang.attribute,
        groupId: 5,
        label: lang.dataSource,
        name: 'valueSource',
        valueSource: 'specified',
        sourceFieldValueType: 'string',
        controlType: 'value',
        value: null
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