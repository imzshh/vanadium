/**
 * Created by benyue.liu on 2017/5/22.
 */
export function getDimensionChartConfig(lang) {
    return [{
        label: lang.dataSourceName,
        name: 'dataSourceName',
        valueSource: 'specified',
        controlType: 'string',
        value: ''
    },{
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
        label: lang.carBodyCode,
        name: 'codes',
        controlType: 'string',
        valueSource: 'specified',
        value: ''
    },{
        label: lang.samplesCount,
        name: 'limit',
        controlType: 'number',
        valueSource: 'specified',
        value: ''
    },{
        label: lang.part,
        name: 'partId',
        controlType: 'part',
        valueSource: 'specified',
        value: ''
    }];
}