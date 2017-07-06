/**
 * Created by benyue.liu on 2017/4/20.
 */
import {borderColor} from '../_reportVariables';

export function getTendencyChartConfig(lang) {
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
        value: 200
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
        groupId: 6,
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
        groupId: 6,
        label: lang.borderColor,
        name: 'borderColor',
        controlType: 'color',
        valueSource: 'specified',
        value: borderColor,
    },{
        groupName: lang.border,
        groupId: 6,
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
        groupId: 5,
        label: lang.dataSource,
        name: 'DataSourceName',
        valueSource: 'specified',
        controlType: 'select',
        controlProps: {
            children: [],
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
        label: lang.chartType,
        name: 'chartType',
        controlType: 'radioGroup',
        controlProps: {
            children: [{
                value: 'line',
                name: lang.line
            },{
                value: 'bar',
                name: lang.bar
            }]
        },
        valueSource: 'specified',
        value: 'line',
    },{
        groupName: lang.basic,
        groupId: 3,
        label: lang.showValue,
        name: 'valueType',
        controlType: 'radioGroup',
        controlProps: {
            children: [{
                value: 'deviation',
                name: lang.deviation
            },{
                value: 'measured',
                name: lang.measured
            }]
        },
        valueSource: 'specified',
        value: 'deviation',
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