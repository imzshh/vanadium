/**
 * Created by benyue.liu on 2017/4/25.
 */
export function getCpOrPpChartConfig(lang) {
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
        value: 400
    },{
        groupName: lang.size,
        groupId: 1,
        label: lang.width,
        name: 'width',
        controlType: 'number',
        valueSource: 'specified',
        value: 600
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
        groupName: lang.time,
        groupId: 2,
        label: lang.timeType,
        name: 'periodType',
        controlType: 'select',
        valueSource: 'specified',
        controlChildren: [{
            value: '2',
            name: lang.daily
        },{
            value: '4',
            name: lang.weekly
        },{
            value: '8',
            name: lang.monthly
        },{
            value: '16',
            name: lang.anyTime
        }],
        value: '2'
    },{
        groupName: lang.time,
        groupId: 2,
        label: lang.startTime,
        name: 'timeFrom',
        controlType: 'dateTime',
        controlProps: {
            showTime: true,
            format: 'YYYY-MM-DD HH:mm:ss'
        },
        valueSource: 'specified',
        value: ''
    },{
        groupName: lang.time,
        groupId: 2,
        label: lang.endTime,
        name: 'timeTo',
        controlType: 'dateTime',
        controlProps: {
            showTime: true,
            format: 'YYYY-MM-DD HH:mm:ss'
        },
        valueSource: 'specified',
        value: ''
    },{
        groupName: lang.time,
        groupId: 2,
        label: lang.showType,
        name: 'reportDurationType',
        controlType: 'select',
        valueSource: 'specified',
        controlChildren: [{
            value: '1',
            name: lang.hourly
        },{
            value: '2',
            name: lang.daily
        },{
            value: '4',
            name: lang.weekly
        },{
            value: '8',
            name: lang.monthly
        }],
        value: '1'
    },{
        groupName: lang.basic,
        groupId: 3,
        label: lang.part,
        name: 'partId',
        controlType: 'part',
        valueSource: 'specified',
        value: ''
    },{
        groupName: lang.basic,
        groupId: 3,
        label: lang.paramSelect,
        name: 'reportStatType',
        controlType: 'radio',
        valueSource: 'specified',
        controlChildren: [{
            value: 'Cp',
            name: 'CP',
        },{
            value: 'Cpk',
            name: 'CPK'
        },{
            value: 'Pp',
            name: 'PP'
        },{
            value: 'Ppk',
            name: 'PPK'
        }],
        value: 'Cp'
    },{
        groupName: lang.basic,
        groupId: 3,
        label: lang.directionSelect,
        name: 'directionSelected',
        valueSource: 'specified',
        controlType: 'checkboxGroup',
        controlProps: {
            options: [{ label: 'X', value: 'x' },{ label: 'Y', value: 'y' },{ label: 'Z', value: 'z' }],
        },
        value: ['x','y','z']
    },{
        groupName: lang.basic,
        groupId: 3,
        label: lang.showFormatter,
        name: 'showFormatter',
        valueSource: 'specified',
        controlType: 'radioGroup',
        controlChildren: [{
            value: 'percentage',
            name: lang.percentage
        },{
            value: 'number',
            name: lang.amount
        }],
        value: 'percentage'
    },{
        groupName: lang.threshold,
        groupId: 4,
        label: lang.spec,
        name: 'spec',
        valueSource: 'specified',
        controlType: 'number',
        controlProps: {
            step: 0.01
        },
        value: 1,
    },{
        groupName: lang.threshold,
        groupId: 4,
        label: lang.rejectSpec,
        name: 'reject',
        valueSource: 'specified',
        controlType: 'number',
        controlProps: {
            step: 0.01
        },
        value: 1.33,
    }];
}