/**
 * Created by benyue.liu on 2017/5/22.
 */
export function getDimensionChartConfig(lang, isDefaultDataSource, partId) {
    if (isDefaultDataSource) {
        return [
            {
                label: lang.dataSourceName,
                name: 'dataSourceName',
                valueSource: 'specified',
                controlType: 'string',
                value: lang.measuringData,
            },
            {
                label: lang.part,
                name: 'partId',
                controlType: 'part',
                valueSource: 'specified',
                value: partId || '',
            },
            {
                label: lang.dimension,
                name: 'dimensionIds',
                controlType: 'dimension',
                controlProps: {
                    multiple: true,
                },
                valueSource: 'specified',
                value: [],
            },
            {
                label: lang.startTime,
                name: 'timeFrom',
                editableInViewMode: true,
                controlType: 'dateTime',
                controlProps: {
                    showTime: true,
                    format: 'YYYY-MM-DD HH:mm:ss',
                },
                valueSource: 'specified',
                value: '',
            },
            {
                label: lang.endTime,
                name: 'timeTo',
                editableInViewMode: true,
                controlType: 'dateTime',
                controlProps: {
                    showTime: true,
                    format: 'YYYY-MM-DD HH:mm:ss',
                },
                valueSource: 'specified',
                value: '',
            },
            {
                label: lang.carBodyCode,
                name: 'codes',
                editableInViewMode: true,
                controlType: 'string',
                valueSource: 'specified',
                value: '',
            },
            {
                label: lang.samplesCount,
                name: 'limit',
                editableInViewMode: true,
                controlType: 'number',
                valueSource: 'specified',
                controlProps: {
                    min: 0,
                },
                value: 14,
            },
        ];
    }
    return [
        {
            label: lang.dataSourceName,
            name: 'dataSourceName',
            valueSource: 'specified',
            controlType: 'string',
            value: '',
        },
        {
            label: lang.part,
            name: 'partId',
            controlType: 'part',
            valueSource: 'specified',
            value: '',
        },
        {
            label: lang.dimension,
            name: 'dimensionIds',
            controlType: 'dimension',
            controlProps: {
                multiple: true,
            },
            valueSource: 'specified',
            value: [],
        },
        {
            label: lang.startTime,
            name: 'timeFrom',
            editableInViewMode: true,
            controlType: 'dateTime',
            controlProps: {
                showTime: true,
                format: 'YYYY-MM-DD HH:mm:ss',
            },
            valueSource: 'specified',
            value: '',
        },
        {
            label: lang.endTime,
            name: 'timeTo',
            editableInViewMode: true,
            controlType: 'dateTime',
            controlProps: {
                showTime: true,
                format: 'YYYY-MM-DD HH:mm:ss',
            },
            valueSource: 'specified',
            value: '',
        },
        {
            label: lang.carBodyCode,
            name: 'codes',
            editableInViewMode: true,
            controlType: 'string',
            valueSource: 'specified',
            value: '',
        },
        {
            label: lang.samplesCount,
            name: 'limit',
            editableInViewMode: true,
            controlType: 'number',
            valueSource: 'specified',
            controlProps: {
                min: 0,
            },
            value: 14,
        },
    ];
}
