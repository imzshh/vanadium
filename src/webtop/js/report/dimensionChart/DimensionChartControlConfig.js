/**
 * Created by benyue.liu on 2017/4/20.
 */
import {borderColor} from '../_reportVariables';

export function getDimensionChartConfig(lang) {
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
        value: 1,
    },{
        groupName: lang.border,
        groupId: 5,
        label: lang.borderColor,
        name: 'borderColor',
        controlType: 'color',
        valueSource: 'specified',
        value: borderColor,
    },{
        groupName: lang.border,
        groupId: 5,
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
    },{
        groupName: lang.binding,
        groupId: 6,
        label: lang.dataSource,
        name: 'DataSourceName',
        valueSource: 'specified',
        controlType: 'select',
        controlProps: {
            allowClear: true,
            type: 'dimensionChart'
        },
        value: ''
    },{
        groupName: lang.sample,
        groupId: 2,
        label: lang.startTime,
        name: 'timeFrom',
        controlType: 'dateTime',
        controlProps: {
            showTime: true,
            format: 'YYYY-MM-DD HH:mm:ss'
        },
        valueSource: 'reportAttribute',
        sourceFieldName: 'reportTimeFrom',
        relevanceSource: 'DataSourceName',
        relevanceFields: "",
        value: ''
    },{
        groupName: lang.sample,
        groupId: 2,
        label: lang.endTime,
        name: 'timeTo',
        controlType: 'dateTime',
        controlProps: {
            showTime: true,
            format: 'YYYY-MM-DD HH:mm:ss'
        },
        valueSource: 'reportAttribute',
        sourceFieldName: 'reportTimeTo',
        relevanceSource: 'DataSourceName',
        relevanceFields: "",
        value: ''
    },{
        groupName: lang.sample,
        groupId: 2,
        label: lang.carBodyCode,
        name: 'codes',
        controlType: 'string',
        valueSource: 'reportAttribute',
        sourceFieldName: 'reportCodes',
        relevanceSource: 'DataSourceName',
        relevanceFields: "",
        value: ''
    },{
        groupName: lang.sample,
        groupId: 2,
        label: lang.samplesCount,
        name: 'limit',
        controlType: 'number',
        controlProps: {
            min: 0
        },
        valueSource: 'reportAttribute',
        sourceFieldName: 'reportLimit',
        relevanceSource: 'DataSourceName',
        relevanceFields: "",
        value: ''
    },{
        groupName: lang.basic,
        groupId: 3,
        label: lang.dimension,
        name: 'dimensionId',
        controlType: 'dimension',
        valueSource: 'specified',
        value: ''
    },{
        groupName: lang.basic,
        groupId: 3,
        label: lang.statisticParams,
        name: 'statisticParams',
        controlType: 'statisticParams',
        valueSource: 'specified',
        value: []
    },{
        groupName: lang.basic,
        groupId: 3,
        label: lang.chartType,
        name: 'chartType',
        controlType: 'radioGroup',
        controlProps: {
            children: [{
                value: 'bar',
                name: lang.bar
            },{
                value: 'line',
                name: lang.line
            }]
        },
        valueSource: 'specified',
        value: 'bar',
    },{
        groupName: lang.basic,
        groupId: 3,
        label: lang.showXAxisLabel,
        name: 'isShowXLabel',
        controlType: 'checkbox',
        valueSource: 'specified',
        value: false
    },{
        groupName: lang.basic,
        groupId: 3,
        label: lang.showNullValues,
        name: 'isShowNullValue',
        controlType: 'checkbox',
        valueSource: 'specified',
        value: false
    }];
}