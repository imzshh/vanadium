/**
 * Created by benyue.liu on 2017/7/20.
 */
import { borderColor } from '../_reportVariables';

export function getThreeDimensionalDeviationVisualizationChartConfig(lang) {
    return [
        {
            groupName: lang.size,
            groupId: 1,
            label: lang.top,
            name: 'top',
            controlType: 'number',
            valueSource: 'specified',
            value: 80,
        },
        {
            groupName: lang.size,
            groupId: 1,
            label: lang.left,
            name: 'left',
            controlType: 'number',
            valueSource: 'specified',
            value: 140,
        },
        {
            groupName: lang.size,
            groupId: 1,
            label: lang.height,
            name: 'height',
            controlType: 'number',
            valueSource: 'specified',
            value: 690,
        },
        {
            groupName: lang.size,
            groupId: 1,
            label: lang.width,
            name: 'width',
            controlType: 'number',
            valueSource: 'specified',
            value: 920,
        },
        //     {
        //     groupName: lang.border,
        //     groupId: 6,
        //     label: lang.borderWidth,
        //     name: 'borderWidth',
        //     controlType: 'number',
        //     controlProps: {
        //         min: 0,
        //         step: 1,
        //     },
        //     valueSource: 'specified',
        //     value: 1,
        // },
        {
            groupName: lang.border,
            groupId: 6,
            label: lang.borderColor,
            name: 'borderColor',
            controlType: 'color',
            valueSource: 'specified',
            value: borderColor,
        },
        {
            groupName: lang.border,
            groupId: 6,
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
            groupId: 5,
            label: lang.dataSource,
            name: 'DataSourceName',
            valueSource: 'specified',
            controlType: 'select',
            controlProps: {
                children: [],
                allowClear: true,
                type: 'dimensionChart',
            },
            value: '',
        },
        {
            groupName: lang.region,
            groupId: 7,
            label: lang.region,
            name: 'regionId',
            controlType: 'regionId',
            valueSource: 'specified',
            value: '',
        },
        {
            name: 'theta',
            value: null,
        },
        {
            name: 'phi',
            value: null,
        },
        {
            name: 'cameraDistance',
            value: null,
        },
    ];
}
