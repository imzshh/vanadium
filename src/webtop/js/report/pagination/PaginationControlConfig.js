/**
 * Created by benyue.liu on 2017/6/15.
 */
export function getPaginationConfig(lang) {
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
        groupName: lang.basic,
        groupId: 3,
        label: lang.paginationType,
        name: 'paginationType',
        controlType: 'select',
        controlProps: {
            children: [{
                value: 'normal',
                name: '1'
            },{
                value: 'normalFull',
                name: '1/100'
            },{
                value: 'pageNumShort',
                name: lang.pageNumShort(1),
            },{
                value: 'pageNumFull',
                name: lang.pageNumFull(1,100)
            }]
        },
        valueSource: 'specified',
        value: 'normal'
    }];
}