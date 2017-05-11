/**
 * Created by benyue.liu on 2017/4/19.
 */
export function getTextConfig(lang) {
    return [{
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
        groupName: lang.font,
        groupId: 2,
        label: lang.fontColor,
        name: 'fontColor',
        controlType: 'color',
        valueSource: 'specified',
        value: [0,0,0]
    },{
        groupName: lang.font,
        groupId: 2,
        label: lang.fontFamily,
        name: 'fontFamily',
        controlType: 'fontFamilySelect',
        valueSource: 'specified',
        value: 'normal'
    },{
        groupName: lang.font,
        groupId: 2,
        label: lang.fontSize,
        name: 'fontSize',
        controlType: 'fontSizeSelect',
        valueSource: 'specified',
        value: 12
    },{
        groupName: lang.font,
        groupId: 2,
        label: lang.fontType,
        name: 'fontStyle',
        controlType: 'fontStyleSelect',
        valueSource: 'specified',
        value: 'normal'
    },{
        groupName: lang.font,
        groupId: 2,
        label: lang.deleteLine,
        name: 'deleteLineChecked',
        controlType: 'checkbox',
        valueSource: 'specified',
        value: false
    },{
        groupName: lang.font,
        groupId: 2,
        label: lang.underline,
        name: 'underlineChecked',
        controlType: 'checkbox',
        valueSource: 'specified',
        value: false
    },{
        groupName: lang.font,
        groupId: 2,
        name: 'text',
        value: ''
    }];
}