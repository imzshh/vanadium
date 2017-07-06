/**
 * Created by benyue.liu on 2017/7/5.
 */
import {borderColor} from '../_reportVariables';

export function getFMOutOfToleranceDistributionChartConfig(lang) {
    return [{
        groupName: lang.size,
        groupId: 1,
        label: lang.top,
        name: 'top',
        controlType: 'number',
        valueSource: 'specified',
        value: 0
    },{
        groupName: lang.size,
        groupId: 1,
        label: lang.left,
        name: 'left',
        controlType: 'number',
        valueSource: 'specified',
        value: 0
    },{
        groupName: lang.size,
        groupId: 1,
        label: lang.height,
        name: 'height',
        controlType: 'number',
        valueSource: 'specified',
        value: 400
    },{
        groupName: lang.size,
        groupId: 1,
        label: lang.width,
        name: 'width',
        controlType: 'number',
        valueSource: 'specified',
        value: 600
    },{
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
    },{
        groupName: lang.border,
        groupId: 9,
        label: lang.borderColor,
        name: 'borderColor',
        controlType: 'color',
        valueSource: 'specified',
        value: borderColor,
    },{
        groupName: lang.border,
        groupId: 9,
        label: lang.borderType,
        name: 'borderType',
        controlType: 'select',
        controlProps: {
            children: [{
                value: 'solid',
                name: lang.solidLine
            },{
                value: 'dashed',
                name: lang.dashedLine
            }]
        },
        valueSource: 'specified',
        value: 'solid'
    },
    //     {
    //     groupName: lang.binding,
    //     groupId: 8,
    //     label: lang.dataSource,
    //     name: 'DataSourceName',
    //     valueSource: 'specified',
    //     controlType: 'select',
    //     controlProps: {
    //         type: 'partSizePassRate'
    //     },
    //     value: ''
    // },
        {
        groupName: lang.dimension,
        groupId: 4,
        label: lang.part,
        name: 'partId',
        controlType: 'part',
        valueSource: 'reportAttribute',
        sourceFieldName: 'partId',
        value: ''
    },{
        groupName: lang.dimension,
        groupId: 4,
        label: lang.region,
        name: 'regionId',
        controlType: 'region',
        valueSource: 'specified',
        value: ''
    },{
        groupName: lang.basic,
        groupId: 5,
        label: lang.showFormatter,
        name: 'showFormatter',
        valueSource: 'specified',
        controlType: 'radioGroup',
        controlProps: {
            children: [{
                value: 'percentage',
                name: lang.percentage
            },{
                value: 'number',
                name: lang.amount
            }],
        },
        value: 'percentage'
    }];
}