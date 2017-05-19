/**
 * Created by benyue.liu on 2017/5/19.
 */
export function getDimensionAttributeConfig(lang) {
    return [{
        groupName: lang.size,
        groupId: 2,
        label: lang.top,
        name: 'top',
        controlType: 'number',
        valueSource: 'specified',
        value: 0
    },{
        groupName: lang.size,
        groupId: 2,
        label: lang.left,
        name: 'left',
        controlType: 'number',
        valueSource: 'specified',
        value: 0
    },{
        groupName: lang.size,
        groupId: 2,
        label: lang.height,
        name: 'height',
        controlType: 'number',
        valueSource: 'specified',
        value: 200
    },{
        groupName: lang.size,
        groupId: 2,
        label: lang.width,
        name: 'width',
        controlType: 'number',
        valueSource: 'specified',
        value: 800
    },{
        groupName: lang.data,
        groupId: 5,
        label: lang.dataSource,
        name: 'DataSourceName',
        valueSource: 'specified',
        controlType: 'string',
        value: ''
    },{
        groupName: lang.data,
        groupId: 5,
        label: lang.dataType,
        name: 'DataSourceType',
        valueSource: 'specified',
        controlType: 'select',
        controlChildren: [{
            value: 'Value',
            name: lang.value
        },{
            value: 'Object',
            name: lang.object
        },{
            value: 'Collection',
            name: lang.collection
        }],
        value: 'Value'
    },{
        groupName: lang.data,
        groupId: 5,
        label: lang.selectOption,
        name: 'CollectionSelectType',
        valueSource: 'specified',
        controlType: 'select',
        controlChildren: [{
            value: 'First',
            name: lang.first
        },{
            value: 'Last',
            name: lang.last
        },{
            value: 'current',
            name: lang.current
        }],
        value: 'Last'
    },{
        groupName: lang.data,
        groupId: 5,
        label: lang.fieldName,
        name: 'FieldName',
        valueSource: 'specified',
        controlType: 'select',
        value: ''
    },{
        groupName: lang.data,
        groupId: 5,
        label: 'format',
        name: 'FormatString',
        valueSource: 'specified',
        controlType: 'string',
        value: ''
    },{
        groupName: lang.image,
        groupId: 1,
        label: lang.image,
        name: 'imageData',
        controlType: 'image',
        controlProps: {
            type: 'image'
        },
        valueSource: 'specified',
        value: ''
    }];
}