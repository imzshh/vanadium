/**
 * Created by benyue.liu on 2017/6/21.
 */
export function getPageInitConfig(lang) {
    return [{
        label: lang.title,
        name: 'pageName',
        bindable: false,
        controlType: 'string',
        valueSource: 'specified',
        value: ''
    },{
        label: lang.master,
        name: 'master',
        controlType: 'select',
        controlProps: {
            allowClear: true,
            children: []
        },
        valueSource: 'specified',
        value: ""
    },{
        label: lang.borderWidth,
        name: 'borderWidth',
        relevanceSource: 'master',
        relevanceField: "",
        controlType: 'number',
        controlProps: {
            min: 0,
            step: 1,
        },
        valueSource: 'specified',
        value: 0,
    },{
        label: lang.borderColor,
        name: 'borderColor',
        relevanceSource: 'master',
        relevanceField: "",
        controlType: 'color',
        valueSource: 'specified',
        value: [0,0,0],
    },{
        label: lang.borderType,
        name: 'borderType',
        relevanceSource: 'master',
        relevanceField: "",
        controlType: 'select',
        controlProps: {
            children: [{
                value: 'solid',
                name: lang.solidLine
            },{
                value: 'dashed',
                name: lang.dashedLine
            }]
        },
        valueSource: 'specified',
        value: 'solid'
    },{
        label: lang.marginTop,
        name: 'marginTop',
        relevanceSource: 'master',
        relevanceField: "",
        controlType: 'number',
        controlProps: {
            step: 1,
        },
        valueSource: 'specified',
        value: 0,
    },{
        label: lang.marginBottom,
        name: 'marginBottom',
        relevanceSource: 'master',
        relevanceField: "",
        controlType: 'number',
        controlProps: {
            step: 1,
        },
        valueSource: 'specified',
        value: 0,
    },{
        label: lang.marginLeft,
        name: 'marginLeft',
        relevanceSource: 'master',
        relevanceField: "",
        controlType: 'number',
        controlProps: {
            step: 1,
        },
        valueSource: 'specified',
        value: 0,
    },{
        label: lang.marginRight,
        name: 'marginRight',
        relevanceSource: 'master',
        relevanceField: "",
        controlType: 'number',
        controlProps: {
            step: 1,
        },
        valueSource: 'specified',
        value: 0,
    }];
}