/**
 * Created by benyue.liu on 2017/6/21.
 */
export function getMastPageInitConfig(lang) {
    return [{
        label: lang.masterName,
        name: 'mastPageName',
        disableEditAttribute: true,
        controlType: 'string',
        bindable: false,
        valueSource: 'specified',
        value: ''
    },{
        label: lang.borderWidth,
        name: 'borderWidth',
        disableEditAttribute: true,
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
        controlType: 'color',
        valueSource: 'specified',
        value: [0,0,0],
    },{
        label: lang.borderType,
        name: 'borderType',
        disableEditAttribute: true,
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
        controlType: 'number',
        controlProps: {
            step: 1,
        },
        valueSource: 'specified',
        value: 0,
    },{
        label: lang.marginVertical,
        name: 'marginVertical',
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
        controlType: 'number',
        controlProps: {
            step: 1,
        },
        valueSource: 'specified',
        value: 0,
    }];
}