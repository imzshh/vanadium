/**
 * Created by benyue.liu on 2017/4/20.
 */
export function getDimensionChartConfig(lang) {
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
        groupName: lang.basic,
        groupId: 3,
        label: lang.dimension,
        name: 'dimensionId',
        controlType: 'dimension',
        valueSource: 'specified',
        value: ''
    },{
        groupName: lang.basic,
        groupId: 3,
        label: lang.statisticParams,
        name: 'statisticParams',
        controlType: 'StatisticParamsSet',
        valueSource: 'specified',
        value: ''
    },{
        groupName: lang.basic,
        groupId: 3,
        label: lang.chartType,
        name: 'chartType',
        controlType: 'radioGroup',
        valueSource: 'specified',
        value: 'line',
        controlChildren: [{
            value: 'line',
            name: lang.line
        },{
            value: 'bar',
            name: lang.bar
        }]
    },{
        groupName: lang.basic,
        groupId: 3,
        label: lang.isShowNullValue,
        name: 'isShowNullValue',
        controlType: 'checkbox',
        valueSource: 'specified',
        value: false
    }];
}