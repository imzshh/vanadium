/**
 * Created by benyue.liu on 2017/5/22.
 */
export function getDimensionChartConfig(lang,isDefaultDataSource) {
    if(isDefaultDataSource){
        return [{
            label: lang.dataSourceName,
            name: 'dataSourceName',
            valueSource: 'specified',
            controlType: 'string',
            value: lang.measuringData
        },{
            label: lang.part,
            name: 'partId',
            controlType: 'part',
            valueSource: 'reportAttribute',
            sourceFieldName: 'partId',
            value: ''
        },{
            label: lang.dimension,
            name: 'dimensionIds',
            controlType: 'dimension',
            controlProps: {
                multiple: true
            },
            valueSource: 'specified',
            value: []
        },{
            label: lang.startTime,
            name: 'timeFrom',
            editableInViewMode: true,
            controlType: 'dateTime',
            controlProps: {
                showTime: true,
                format: 'YYYY-MM-DD HH:mm:ss'
            },
            valueSource: 'reportAttribute',
            sourceFieldName: 'reportTimeFrom',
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
            valueSource: 'reportAttribute',
            sourceFieldName: 'reportTimeTo',
            value: ''
        },{
            label: lang.carBodyCode,
            name: 'codes',
            editableInViewMode: true,
            controlType: 'string',
            valueSource: 'reportAttribute',
            sourceFieldName: 'reportCodes',
            value: ''
        },{
            label: lang.samplesCount,
            name: 'limit',
            editableInViewMode: true,
            controlType: 'number',
            valueSource: 'reportAttribute',
            sourceFieldName: 'reportLimit',
            controlProps: {
                min: 0
            },
            value: ''
        }];
    }
    return [{
        label: lang.dataSourceName,
        name: 'dataSourceName',
        valueSource: 'specified',
        controlType: 'string',
        value: ''
    },{
        label: lang.part,
        name: 'partId',
        controlType: 'part',
        valueSource: 'specified',
        sourceFieldName: 'partId',
        value: ''
    },{
        label: lang.dimension,
        name: 'dimensionIds',
        controlType: 'dimension',
        controlProps: {
            multiple: true
        },
        valueSource: 'specified',
        value: []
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