/**
 * Created by benyue.liu on 2017/4/20.
 */
import { borderBlackColor } from '../_reportVariables';

export function getBoxPlotChartConfig(lang) {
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
            name: 'width',
            value: 120,
        },
        {
            name: 'height',
            value: 80,
        },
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
            value: borderBlackColor,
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
            groupId: 3,
            label: lang.dimension,
            name: 'dimensionName',
            controlType: 'dimension',
            controlProps: {
                valuePropName: 'code',
            },
            valueSource: 'specified',
            value: '',
        },
    ];
}
