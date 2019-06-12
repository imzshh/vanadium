/**
 * Created by benyue.liu on 2017/4/19.
 */
import {borderColor,textBackGroundColor,textFontColor} from '../_reportVariables';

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
        groupName: lang.border,
        groupId: 6,
        label: lang.borderWidth,
        name: 'borderWidth',
        controlType: 'number',
        controlProps: {
            min: 0,
            step: 1,
        },
        valueSource: 'specified',
        value: 0,
    },{
        groupName: lang.border,
        groupId: 6,
        label: lang.borderColor,
        name: 'borderColor',
        controlType: 'color',
        valueSource: 'specified',
        value: borderColor,
    },{
        groupName: lang.border,
        groupId: 6,
        label: lang.borderType,
        name: 'borderType',
        controlType: 'select',
        controlProps: {
            children: [{
                value: 'solid',
                name: lang.solidLine
            },{
                value: 'dashed',
                name: lang.dashedLine
            }]
        },
        valueSource: 'specified',
        value: 'solid'
    },{
        groupName: lang.binding,
        groupId: 5,
        label: lang.dataSource,
        name: 'DataSourceName',
        valueSource: 'specified',
        controlType: 'select',
        controlProps: {
            allowClear: true,
        },
        value: ''
    },{
        groupName: lang.binding,
        groupId: 5,
        label: lang.dataSourceType,
        name: 'DataSourceType',
        valueSource: 'specified',
        controlType: 'select',
        controlProps: {
            children: [{
                value: 'Value',
                name: lang.value
            },{
                value: 'Object',
                name: lang.object
            },{
                value: 'Collection',
                name: lang.collection
            }],
        },
        value: 'Value'
    },{
        groupName: lang.binding,
        groupId: 5,
        label: lang.collectionItem,
        name: 'CollectionSelectType',
        valueSource: 'specified',
        controlType: 'select',
        controlProps: {
            children: [{
                value: 'First',
                name: lang.firstItem
            },{
                value: 'Last',
                name: lang.lastItem
            }],
        },
        value: 'Last'
    },{
        groupName: lang.binding,
        groupId: 5,
        label: lang.fieldName,
        name: 'FieldName',
        valueSource: 'specified',
        controlType: 'select',
        value: ''
    },{
        groupName: lang.binding,
        groupId: 5,
        label: lang.valueType,
        name: 'ValueType',
        valueSource: 'specified',
        controlType: 'select',
        controlProps: {
            children: [{
                value: 'dateTime',
                name: lang.time
            },{
                value: 'string',
                name: lang.string
            },{
                value: 'number',
                name: lang.number
            },{
                value: 'object',
                name: lang.object
            }],
        },
        value: 'string'
    },{
        groupName: lang.binding,
        groupId: 5,
        label: 'format',
        name: 'FormatString',
        valueSource: 'specified',
        controlType: 'string',
        value: ''
    },{
        groupName: lang.text,
        groupId: 2,
        label: lang.color,
        name: 'fontColor',
        controlType: 'color',
        valueSource: 'specified',
        value: textFontColor
    },{
        groupName: lang.text,
        groupId: 2,
        label: lang.backgroundColor,
        name: 'textBackgroundColor',
        controlType: 'color',
        valueSource: 'specified',
        value: textBackGroundColor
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
        controlType: 'number',
        controlProps: {
            min: 8,
            step: 1,
        },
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
        groupName: lang.text,
        groupId: 2,
        label: lang.horizontalAlignment,
        name: 'horizontalAlignment',
        controlType: 'select',
        controlProps: {
            children: [{
                value: 'left',
                name: lang.leftJustified
            },{
                value: 'center',
                name: lang.horizontalCenter,
            },{
                value: 'right',
                name: lang.rightJustified,
            }]
        },
        valueSource: 'specified',
        value: 'left'
    },{
        groupName: lang.text,
        groupId: 2,
        label: lang.text,
        name: 'text',
        controlType: 'string',
        valueSource: 'specified',
        value: ''
    }];
}