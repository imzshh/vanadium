/**
 * Created by benyue.liu on 2017/6/14.
 */
export function getMeasuredValueInfoConfig(lang) {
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
        groupName: lang.binding,
        groupId: 5,
        label: lang.dataSource,
        name: 'DataSourceName',
        valueSource: 'specified',
        controlType: 'string',
        value: ''
    },{
        groupName: lang.basic,
        groupId: 3,
        label: lang.dimension,
        name: 'dimensionId',
        controlType: 'dimension',
        valueSource: 'specified',
        value: ''
    }];
}