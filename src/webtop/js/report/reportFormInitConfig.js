/**
 * Created by benyue.liu on 2017/6/21.
 */
export function getReportInitConfig(lang,partId) {
    return [
    //     {
    //     label: lang.paperType,
    //     name: 'paperType',
    //     disableEditAttribute: true,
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
        disableEditAttribute: true,
        editableInViewMode: true,
        bindable: false,
        controlType: 'slider',
        controlProps: {
            min: 0.5,
            max: 2,
            step: 0.1,
            included: false
        },
        valueSource: 'specified',
        value: 1
    },{
        label: lang.part,
        name: 'partId',
        controlType: 'part',
        disableEditAttribute: true,
        valueSource: 'specified',
        value: partId
    }];
}