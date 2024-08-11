/**
 * Created by benyue.liu on 2017/4/18.
 */
import { borderColor } from '../_reportVariables';

export function getHistogramChartConfig(lang) {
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
            label: lang.height,
            name: 'height',
            controlType: 'number',
            valueSource: 'specified',
            value: 200,
        },
        {
            groupName: lang.size,
            groupId: 1,
            label: lang.width,
            name: 'width',
            controlType: 'number',
            valueSource: 'specified',
            value: 600,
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
            groupName: lang.sample,
            groupId: 2,
            label: lang.startTime,
            name: 'timeFrom',
            controlType: 'dateTime',
            controlProps: {
                showTime: true,
                format: 'YYYY-MM-DD HH:mm:ss',
            },
            valueSource: 'specified',
            value: '',
        },
        {
            groupName: lang.sample,
            groupId: 2,
            label: lang.endTime,
            name: 'timeTo',
            controlType: 'dateTime',
            controlProps: {
                showTime: true,
                format: 'YYYY-MM-DD HH:mm:ss',
            },
            valueSource: 'specified',
            value: '',
        },
        {
            groupName: lang.sample,
            groupId: 2,
            label: lang.carBodyCode,
            name: 'codes',
            controlType: 'string',
            valueSource: 'specified',
            value: '',
        },
        {
            groupName: lang.sample,
            groupId: 2,
            label: lang.samplesCount,
            name: 'limit',
            controlType: 'number',
            controlProps: {
                min: 0,
            },
            valueSource: 'specified',
            value: '',
        },
        {
            groupName: lang.basic,
            groupId: 3,
            label: lang.dimension,
            name: 'dimensionId',
            controlType: 'dimension',
            valueSource: 'specified',
            value: '',
        },
    ];
}
