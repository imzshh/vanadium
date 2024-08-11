/**
 * Created by benyue.liu on 2017/4/26.
 */
import { borderColor } from '../_reportVariables';

export function getCIIChartConfig(lang) {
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
            groupName: lang.basic,
            groupId: 2,
            label: lang.part,
            name: 'partId',
            controlType: 'part',
            valueSource: 'specified',
            value: '',
        },
        {
            groupName: lang.basic,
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
            groupName: lang.basic,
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
            groupName: lang.basic,
            groupId: 2,
            label: lang.reportType,
            name: 'statisticPeriodType',
            controlType: 'select',
            controlProps: {
                children: [
                    {
                        value: '1',
                        name: lang.hourly,
                    },
                    {
                        value: '2',
                        name: lang.daily,
                    },
                    {
                        value: '4',
                        name: lang.weekly,
                    },
                    {
                        value: '8',
                        name: lang.monthly,
                    },
                ],
            },
            valueSource: 'specified',
            value: '1',
        },
        {
            groupName: lang.basic,
            groupId: 2,
            label: lang.targetLine,
            name: 'targetLineValue',
            valueSource: 'specified',
            controlType: 'number',
            controlProps: {
                step: 0.01,
                min: 0,
                max: 100,
            },
            value: 3,
        },
    ];
}
