/**
 * Created by benyue.liu on 2017/4/26.
 */
import {borderColor} from '../_reportVariables';

export function getQualificationRateChartConfig(lang) {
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
        relevanceSource: 'reportGroupType',
        relevanceFields: 'cycle',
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
        relevanceSource: 'reportGroupType',
        relevanceFields: 'cycle',
        value: ''
    },{
        groupName: lang.sample,
        groupId: 2,
        label: lang.carBodyCode,
        name: 'codes',
        controlType: 'string',
        valueSource: 'reportAttribute',
        sourceFieldName: 'reportCodes',
        relevanceSource: 'reportGroupType',
        relevanceFields: 'cycle',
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
        relevanceSource: 'reportGroupType',
        relevanceFields: 'cycle',
        value: ''
    },{
        groupName: lang.date,
        groupId: 9,
        label: lang.date,
        name: 'beginTime',
        controlType: 'dateTime',
        controlProps: {
            format: 'YYYY-MM-DD'
        },
        valueSource: 'specified',
        relevanceSource: 'reportGroupType',
        relevanceFields: 'period',
        value: ''
    },{
        groupName: lang.date,
        groupId: 9,
        label: lang.dataType,
        name: 'reportDurationType',
        controlType: 'select',
        controlProps: {
            children: [{
                value: '2',
                name: lang.selectCurrentDayData
            },{
                value: '4',
                name: lang.selectCurrentWeekData
            },{
                value: '8',
                name: lang.selectCurrentMonthData
            }],
        },
        valueSource: 'specified',
        relevanceSource: 'reportGroupType',
        relevanceFields: 'period',
        value: '2'
    },{
        groupName: lang.productionTrend,
        groupId: 3,
        label: 'Trend',
        name: 'isTrendSelected',
        controlType: 'checkbox',
        valueSource: 'specified',
        value: false
    },{
        groupName: lang.productionTrend,
        groupId: 3,
        label: 'Spec',
        name: 'isSpecSelected',
        controlType: 'checkbox',
        valueSource: 'specified',
        value: true
    },{
        groupName: lang.productionTrend,
        groupId: 3,
        label: 'Reject',
        name: 'isRejectSelected',
        controlType: 'checkbox',
        valueSource: 'specified',
        value: true
    },{
        groupName: lang.productionTrend,
        groupId: 3,
        label: 'Undetermined',
        name: 'isUndeterminedSelected',
        controlType: 'checkbox',
        valueSource: 'specified',
        value: false
    },{
        groupName: lang.basic,
        groupId: 4,
        label: lang.part,
        name: 'partId',
        controlType: 'part',
        valueSource: 'reportAttribute',
        sourceFieldName: 'partId',
        value: ''
    },{
        groupName: lang.basic,
        groupId: 4,
        label: lang.queryMode,
        name: 'reportGroupType',
        controlType: 'radioGroup',
        controlProps: {
            children: [{
                value: 'cycle',
                name: lang.sample
            },{
                value: 'region',
                name: lang.region
            },{
                value: 'period',
                name: lang.time
            }],
        },
        valueSource: 'specified',
        value: 'cycle'
    },{
        groupName: lang.basic,
        groupId: 4,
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