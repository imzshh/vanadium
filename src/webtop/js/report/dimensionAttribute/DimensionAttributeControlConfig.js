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
        label: lang.width,
        name: 'width',
        controlType: 'number',
        valueSource: 'specified',
        value: 800
    },{
        groupName: lang.size,
        groupId: 2,
        label: lang.zIndex,
        name: 'zIndex',
        controlType: 'number',
        controlProps: {
            min: 1,
            max: 20,
            step: 1
        },
        valueSource: 'specified',
        value: 1
    },{
        groupName: lang.binding,
        groupId: 5,
        label: lang.dataSource,
        name: 'DataSourceName',
        valueSource: 'specified',
        controlType: 'select',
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
    },{
        groupName: lang.basic,
        groupId: 8,
        label: "Model",
        name: 'modelName',
        controlType: 'string',
        valueSource: 'specified',
        value: ''
    },{
        groupName: lang.basic,
        groupId: 8,
        label: "Plant",
        name: 'plantName',
        controlType: 'string',
        valueSource: 'specified',
        value: ''
    }];
}