/**
 * Created by benyue.liu on 2017/6/21.
 */
export function getReportInitConfig(lang, partId) {
    return [
        //     {
        //     label: lang.paperType,
        //     name: 'paperType',
        //     controlType: 'select',
        //     controlProps: {
        //         children: [{
        //             value: 'portrait',
        //             name: lang.verticalDir
        //         },{
        //             value: 'landscape',
        //             name: lang.horizontalDir
        //         }],
        //     },
        //     valueSource: 'specified',
        //     value: 'landscape',
        // },
        {
            label: lang.zoomRate,
            name: 'zoom',
            editableInViewMode: true,
            bindable: false,
            controlType: 'slider',
            controlProps: {
                min: 0.5,
                max: 2,
                step: 0.1,
                included: false,
            },
            valueSource: 'specified',
            value: 1,
        },
        // ,{
        //     label: lang.part,
        //     name: 'partId',
        //     controlType: 'part',
        //     valueSource: 'specified',
        //     value: partId
        // },{
        //     label: lang.startTime,
        //     name: 'reportTimeFrom',
        //     editableInViewMode: true,
        //     controlType: 'dateTime',
        //     controlProps: {
        //         showTime: true,
        //         format: 'YYYY-MM-DD HH:mm:ss'
        //     },
        //     valueSource: 'specified',
        //     value: ''
        // },{
        //     label: lang.endTime,
        //     name: 'reportTimeTo',
        //     editableInViewMode: true,
        //     controlType: 'dateTime',
        //     controlProps: {
        //         showTime: true,
        //         format: 'YYYY-MM-DD HH:mm:ss'
        //     },
        //     valueSource: 'specified',
        //     value: ''
        // },{
        //     label: lang.carBodyCode,
        //     name: 'reportCodes',
        //     editableInViewMode: true,
        //     controlType: 'string',
        //     valueSource: 'specified',
        //     value: ''
        // },{
        //     label: lang.samplesCount,
        //     name: 'reportLimit',
        //     editableInViewMode: true,
        //     controlType: 'number',
        //     controlProps: {
        //         min: 0
        //     },
        //     valueSource: 'specified',
        //     value: ''
        // }
    ];
}
