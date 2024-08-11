/**
 * Created by benyue.liu on 2017/6/15.
 */
import { borderColor } from '../_reportVariables';

export function getPaginationConfig(lang) {
    return [
        {
            groupName: lang.size,
            groupId: 1,
            label: lang.top,
            name: 'top',
            controlType: 'number',
            valueSource: 'specified',
            value: 0,
        },
        {
            groupName: lang.size,
            groupId: 1,
            label: lang.left,
            name: 'left',
            controlType: 'number',
            valueSource: 'specified',
            value: 0,
        },
        {
            groupName: lang.size,
            groupId: 1,
            label: lang.width,
            name: 'width',
            controlType: 'number',
            valueSource: 'specified',
            value: 100,
        },
        {
            name: 'height',
            value: 30,
        },
        {
            groupName: lang.border,
            groupId: 5,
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
            groupName: lang.border,
            groupId: 5,
            label: lang.borderColor,
            name: 'borderColor',
            controlType: 'color',
            valueSource: 'specified',
            value: borderColor,
        },
        {
            groupName: lang.border,
            groupId: 5,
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
            groupName: lang.text,
            groupId: 2,
            label: lang.fontSize,
            name: 'fontSize',
            controlType: 'number',
            controlProps: {
                min: 8,
                step: 1,
            },
            valueSource: 'specified',
            value: 12,
        },
        {
            groupName: lang.basic,
            groupId: 3,
            label: lang.paginationType,
            name: 'paginationType',
            controlType: 'select',
            controlProps: {
                children: [
                    {
                        value: 'normal',
                        name: '1',
                    },
                    {
                        value: 'normalFull',
                        name: '1/100',
                    },
                    {
                        value: 'pageNumShort',
                        name: lang.pageNumShort(1),
                    },
                    {
                        value: 'pageNumFull',
                        name: lang.pageNumFull(1, 100),
                    },
                    {
                        value: 'pageOf',
                        name: `Page: 1 of 100`,
                    },
                ],
            },
            valueSource: 'specified',
            value: 'normal',
        },
        {
            groupName: lang.basic,
            groupId: 3,
            label: lang.horizontalAlignment,
            name: 'horizontalAlignment',
            controlType: 'select',
            controlProps: {
                children: [
                    {
                        value: 'left',
                        name: lang.leftJustified,
                    },
                    {
                        value: 'center',
                        name: lang.horizontalCenter,
                    },
                    {
                        value: 'right',
                        name: lang.rightJustified,
                    },
                ],
            },
            valueSource: 'specified',
            value: 'center',
        },
    ];
}
