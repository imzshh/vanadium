/**
 * Created by benyue.liu on 2017/6/15.
 */
export function getTendencyChartConfig(lang) {
    return [{
        label: lang.dataSourceName,
        name: 'dataSourceName',
        valueSource: 'specified',
        controlType: 'string',
        value: ''
    },{
        label: lang.dimension,
        name: 'dimensionId',
        controlType: 'dimension',
        valueSource: 'specified',
        value: ''
    },{
        label: lang.startTime,
        name: 'timeFrom',
        editableInViewMode: true,
        controlType: 'dateTime',
        controlProps: {
            showTime: true,
            format: 'YYYY-MM-DD HH:mm:ss'
        },
        valueSource: 'specified',
        value: ''
    },{
        label: lang.endTime,
        name: 'timeTo',
        editableInViewMode: true,
        controlType: 'dateTime',
        controlProps: {
            showTime: true,
            format: 'YYYY-MM-DD HH:mm:ss'
        },
        valueSource: 'specified',
        value: ''
    },{
        label: lang.carBodyCode,
        name: 'codes',
        editableInViewMode: true,
        controlType: 'string',
        valueSource: 'specified',
        value: ''
    },{
        label: lang.samplesCount,
        name: 'limit',
        editableInViewMode: true,
        controlType: 'number',
        valueSource: 'specified',
        controlProps: {
            min: 0
        },
        value: ''
    }];
}