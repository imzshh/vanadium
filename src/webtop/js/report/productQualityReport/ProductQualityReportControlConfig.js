/**
 * Created by benyue.liu on 2017/5/11.
 */
import { borderColor } from '../_reportVariables';

export function getProductQualityReportConfig(lang) {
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
            value: 80,
        },
        {
            groupName: lang.size,
            groupId: 1,
            label: lang.height,
            name: 'height',
            controlType: 'number',
            valueSource: 'specified',
            value: 670,
        },
        {
            groupName: lang.size,
            groupId: 1,
            label: lang.width,
            name: 'width',
            controlType: 'number',
            valueSource: 'specified',
            value: 1030,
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
        // ,{
        //     groupName: lang.border,
        //     groupId: 5,
        //     label: lang.borderColor,
        //     name: 'borderColor',
        //     controlType: 'color',
        //     valueSource: 'specified',
        //     value: borderColor,
        // },{
        //     groupName: lang.border,
        //     groupId: 5,
        //     label: lang.borderType,
        //     name: 'borderType',
        //     controlType: 'select',
        //     controlProps: {
        //         children: [{
        //             value: 'solid',
        //             name: lang.solidLine
        //         },{
        //             value: 'dashed',
        //             name: lang.dashedLine
        //         }]
        //     },
        //     valueSource: 'specified',
        //     value: 'solid'
        // }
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
            name: 'regionId',
            value: '',
        },
        {
            groupName: lang.region,
            groupId: 3,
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
            name: 'title',
            value: '',
        },
    ];
}
