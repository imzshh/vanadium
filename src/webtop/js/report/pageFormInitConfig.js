/**
 * Created by benyue.liu on 2017/6/21.
 */
export function getPageInitConfig(lang) {
    return [{
        label: lang.title,
        name: 'pageName',
        disableEditAttribute: true,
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
        disableEditAttribute: true,
        valueSource: 'specified',
        value: ""
    },{
        label: lang.borderWidth,
        name: 'borderWidth',
        disableEditAttribute: true,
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
        disableEditAttribute: true,
        relevanceSource: 'master',
        relevanceField: "",
        controlType: 'color',
        valueSource: 'specified',
        value: [0,0,0],
    },{
        label: lang.borderType,
        name: 'borderType',
        disableEditAttribute: true,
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
        label: lang.marginHorizontal,
        name: 'marginHorizontal',
        disableEditAttribute: true,
        relevanceSource: 'master',
        relevanceField: "",
        controlType: 'number',
        controlProps: {
            step: 1,
        },
        valueSource: 'specified',
        value: 0,
    },{
        label: lang.marginVertical,
        name: 'marginVertical',
        disableEditAttribute: true,
        relevanceSource: 'master',
        relevanceField: "",
        controlType: 'number',
        controlProps: {
            step: 1,
        },
        valueSource: 'specified',
        value: 0,
    },{
        label: lang.marginTop,
        name: 'marginTop',
        disableEditAttribute: true,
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
        disableEditAttribute: true,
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
        disableEditAttribute: true,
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
        disableEditAttribute: true,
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