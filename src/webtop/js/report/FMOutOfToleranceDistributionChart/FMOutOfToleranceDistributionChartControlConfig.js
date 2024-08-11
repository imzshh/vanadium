/**
 * Created by benyue.liu on 2017/7/5.
 */
import { borderColor } from '../_reportVariables';

export function getFMOutOfToleranceDistributionChartConfig(lang) {
    return [
        {
            groupName: lang.size,
            groupId: 1,
            label: lang.top,
            name: 'top',
            controlType: 'number',
            valueSource: 'specified',
            value: 30,
        },
        {
            groupName: lang.size,
            groupId: 1,
            label: lang.left,
            name: 'left',
            controlType: 'number',
            valueSource: 'specified',
            value: 30,
        },
        {
            groupName: lang.size,
            groupId: 1,
            label: lang.height,
            name: 'height',
            controlType: 'number',
            valueSource: 'specified',
            value: 720,
        },
        {
            groupName: lang.size,
            groupId: 1,
            label: lang.width,
            name: 'width',
            controlType: 'number',
            valueSource: 'specified',
            value: 1130,
        },
        {
            groupName: lang.border,
            groupId: 9,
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
            groupId: 9,
            label: lang.borderColor,
            name: 'borderColor',
            controlType: 'color',
            valueSource: 'specified',
            value: borderColor,
        },
        {
            groupName: lang.border,
            groupId: 9,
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
            groupId: 8,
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
            name: 'regionId',
            value: '',
        },
        {
            groupName: lang.dimension,
            groupId: 4,
            label: lang.region,
            name: 'regionName',
            controlType: 'region',
            controlProps: {
                regionId: '',
            },
            valueSource: 'specified',
            value: '',
        },
        {
            groupName: lang.basic,
            groupId: 5,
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
        {
            name: 'title',
            value: '',
        },
    ];
}
