/**
 * Created by benyue.liu on 2017/4/26.
 */
export function getQualificationRateChartConfig(lang) {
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
        value: 200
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
        groupName: lang.sample,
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
        groupName: lang.sample,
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
        groupName: lang.sample,
        groupId: 2,
        label: lang.carBodyCode,
        name: 'codes',
        controlType: 'string',
        valueSource: 'specified',
        value: ''
    },{
        groupName: lang.sample,
        groupId: 2,
        label: lang.samplesCount,
        name: 'limit',
        controlType: 'number',
        valueSource: 'specified',
        value: ''
    },{
        groupName: lang.productionTrend,
        groupId: 3,
        label: 'Trend',
        name: 'isTrendSelected',
        controlType: 'checkbox',
        valueSource: 'specified',
        value: false
    },{
        groupName: lang.productionTrend,
        groupId: 3,
        label: 'Spec',
        name: 'isSpecSelected',
        controlType: 'checkbox',
        valueSource: 'specified',
        value: true
    },{
        groupName: lang.productionTrend,
        groupId: 3,
        label: 'Reject',
        name: 'isRejectSelected',
        controlType: 'checkbox',
        valueSource: 'specified',
        value: true
    },{
        groupName: lang.productionTrend,
        groupId: 3,
        label: 'Undetermined',
        name: 'isUndeterminedSelected',
        controlType: 'checkbox',
        valueSource: 'specified',
        value: false
    },{
        groupName: lang.basic,
        groupId: 4,
        label: lang.part,
        name: 'partId',
        controlType: 'part',
        valueSource: 'specified',
        value: ''
    },{
        groupName: lang.basic,
        groupId: 4,
        label: lang.showFormatter,
        name: 'showFormatter',
        valueSource: 'specified',
        controlType: 'radioGroup',
        controlProps: {
            children: [{
                value: 'percentage',
                name: lang.percentage
            },{
                value: 'number',
                name: lang.amount
            }],
        },
        value: 'percentage'
    }];
}