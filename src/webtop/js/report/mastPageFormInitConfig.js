/**
 * Created by benyue.liu on 2017/6/21.
 */
import { borderColor } from './_reportVariables';

export function getMastPageInitConfig(lang) {
    return [
        {
            label: lang.masterName,
            name: 'mastPageName',
            controlType: 'string',
            bindable: false,
            valueSource: 'specified',
            value: '',
        },
        {
            label: lang.borderWidth,
            name: 'borderWidth',
            controlType: 'number',
            controlProps: {
                min: 0,
                step: 1,
            },
            valueSource: 'specified',
            value: 0,
        },
        {
            label: lang.borderColor,
            name: 'borderColor',
            controlType: 'color',
            valueSource: 'specified',
            value: borderColor,
        },
        {
            label: lang.borderType,
            name: 'borderType',
            controlType: 'select',
            controlProps: {
                children: [
                    {
                        value: 'solid',
                        name: lang.solidLine,
                    },
                    {
                        value: 'dashed',
                        name: lang.dashedLine,
                    },
                ],
            },
            valueSource: 'specified',
            value: 'solid',
        },
        {
            label: lang.marginTop,
            name: 'marginTop',
            controlType: 'number',
            controlProps: {
                step: 1,
            },
            valueSource: 'specified',
            value: 0,
        },
        {
            label: lang.marginBottom,
            name: 'marginBottom',
            controlType: 'number',
            controlProps: {
                step: 1,
            },
            valueSource: 'specified',
            value: 0,
        },
        {
            label: lang.marginLeft,
            name: 'marginLeft',
            controlType: 'number',
            controlProps: {
                step: 1,
            },
            valueSource: 'specified',
            value: 0,
        },
        {
            label: lang.marginRight,
            name: 'marginRight',
            controlType: 'number',
            controlProps: {
                step: 1,
            },
            valueSource: 'specified',
            value: 0,
        },
    ];
}
