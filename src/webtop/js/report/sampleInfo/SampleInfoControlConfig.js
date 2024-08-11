/**
 * Created by benyue.liu on 2017/5/19.
 */
import { borderColor } from '../_reportVariables';

export function getSampleInfoConfig(lang) {
    return [
        {
            groupName: lang.size,
            groupId: 2,
            label: lang.top,
            name: 'top',
            controlType: 'number',
            valueSource: 'specified',
            value: 693,
        },
        {
            groupName: lang.size,
            groupId: 2,
            label: lang.left,
            name: 'left',
            controlType: 'number',
            valueSource: 'specified',
            value: 80,
        },
        {
            groupName: lang.size,
            groupId: 2,
            label: lang.width,
            name: 'width',
            controlType: 'number',
            valueSource: 'specified',
            value: 1030,
        },
        {
            name: 'height',
            value: 66.5,
        },
        // ,{
        //     groupName: lang.border,
        //     groupId: 5,
        //     label: lang.borderWidth,
        //     name: 'borderWidth',
        //     controlType: 'number',
        //     controlProps: {
        //         min: 0,
        //         step: 1,
        //     },
        //     valueSource: 'specified',
        //     value: 1,
        // }
        {
            name: 'borderWidth',
            value: 1,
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
            groupName: lang.binding,
            groupId: 6,
            label: lang.dataSource,
            name: 'DataSourceName',
            valueSource: 'specified',
            controlType: 'select',
            controlProps: {
                allowClear: true,
                type: 'dimensionChart',
            },
            value: '',
        },
        {
            groupName: lang.basic,
            groupId: 1,
            label: lang.image,
            name: 'imageData',
            controlType: 'image',
            controlProps: {
                type: 'image',
            },
            valueSource: 'specified',
            value: '',
        },
        {
            groupName: lang.basic,
            groupId: 1,
            label: 'Client',
            name: 'client',
            controlType: 'string',
            valueSource: 'specified',
            value: '',
        },
        {
            groupName: lang.basic,
            groupId: 1,
            label: 'Operator',
            name: 'operator',
            controlType: 'string',
            valueSource: 'specified',
            value: '',
        },
    ];
}
