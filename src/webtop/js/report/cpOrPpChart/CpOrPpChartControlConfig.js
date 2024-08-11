/**
 * Created by benyue.liu on 2017/4/25.
 */
import { borderColor } from '../_reportVariables';

export function getCpOrPpChartConfig(lang) {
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
            value: 400,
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
            groupName: lang.time,
            groupId: 2,
            label: lang.reportType,
            name: 'periodType',
            controlType: 'select',
            controlProps: {
                children: [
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
                    {
                        value: '16',
                        name: lang.anyTime,
                    },
                ],
            },
            valueSource: 'specified',
            value: '2',
        },
        {
            groupName: lang.time,
            groupId: 2,
            label: lang.startTime,
            relevanceSource: 'periodType',
            relevanceFields: '16',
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
            groupName: lang.time,
            groupId: 2,
            label: lang.endTime,
            relevanceSource: 'periodType',
            relevanceFields: '16',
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
            groupName: lang.time,
            groupId: 2,
            label: lang.timeType,
            relevanceSource: 'periodType',
            relevanceFields: '16',
            name: 'reportDurationType',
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
            groupName: lang.time,
            groupId: 2,
            label: lang.reportTime,
            relevanceSource: 'periodType',
            relevanceFields: ['2', '4', '8'],
            name: 'reportTime',
            controlType: 'dateTime',
            controlProps: {
                format: 'YYYY-MM-DD',
            },
            valueSource: 'specified',
            value: '',
        },
        {
            groupName: lang.threshold,
            groupId: 4,
            label: lang.spec,
            name: 'spec',
            valueSource: 'specified',
            controlType: 'number',
            controlProps: {
                step: 0.01,
            },
            value: 1,
        },
        {
            groupName: lang.threshold,
            groupId: 4,
            label: lang.rejectSpec,
            name: 'reject',
            valueSource: 'specified',
            controlType: 'number',
            controlProps: {
                step: 0.01,
            },
            value: 1.33,
        },
        {
            groupName: lang.basic,
            groupId: 3,
            label: lang.part,
            name: 'partId',
            controlType: 'part',
            valueSource: 'specified',
            value: '',
        },
        {
            groupName: lang.basic,
            groupId: 3,
            label: lang.region,
            name: 'regionId',
            controlType: 'regionId',
            valueSource: 'specified',
            relevanceSource: 'DataSourceName',
            relevanceFields: '',
            value: '',
        },
        {
            groupName: lang.basic,
            groupId: 3,
            label: lang.paramSelect,
            name: 'reportStatType',
            controlType: 'radioGroup',
            controlProps: {
                children: [
                    {
                        value: 'Cp',
                        name: 'CP',
                    },
                    {
                        value: 'Cpk',
                        name: 'CPK',
                    },
                    {
                        value: 'Pp',
                        name: 'PP',
                    },
                    {
                        value: 'Ppk',
                        name: 'PPK',
                    },
                ],
            },
            valueSource: 'specified',
            value: 'Cp',
        },
        {
            groupName: lang.basic,
            groupId: 3,
            label: lang.showFormatter,
            name: 'showFormatter',
            valueSource: 'specified',
            controlType: 'radioGroup',
            controlProps: {
                children: [
                    {
                        value: 'percentage',
                        name: lang.percentage,
                    },
                    {
                        value: 'number',
                        name: lang.amount,
                    },
                ],
            },
            value: 'percentage',
        },
    ];
}
