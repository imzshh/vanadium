/**
 * Created by benyue.liu on 2017/5/22.
 */
export function getFMPassRateConfig(lang) {
    return [
        {
            label: lang.dataSourceName,
            name: 'dataSourceName',
            valueSource: 'specified',
            controlType: 'string',
            value: '',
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
            controlProps: {
                min: 0,
            },
            valueSource: 'specified',
            value: 14,
        },
        {
            label: 'Trend',
            name: 'isTrendSelected',
            editableInViewMode: true,
            controlType: 'checkbox',
            valueSource: 'specified',
            value: true,
        },
        {
            label: 'Spec',
            name: 'isSpecSelected',
            editableInViewMode: true,
            controlType: 'checkbox',
            valueSource: 'specified',
            value: true,
        },
        {
            label: 'Reject',
            name: 'isRejectSelected',
            editableInViewMode: true,
            controlType: 'checkbox',
            valueSource: 'specified',
            value: false,
        },
        {
            label: 'Undetermined',
            name: 'isUndeterminedSelected',
            editableInViewMode: true,
            controlType: 'checkbox',
            valueSource: 'specified',
            value: false,
        },
        {
            label: lang.part,
            name: 'partId',
            controlType: 'part',
            valueSource: 'specified',
            value: '',
        },
        {
            label: lang.region,
            name: 'regionId',
            controlType: 'regionId',
            valueSource: 'specified',
            value: '',
        },
    ];
}
