/**
 * Created by benyue.liu on 2017/6/7.
 */
import {borderColor} from '../_reportVariables';

export function getSkeletonChartConfig(lang) {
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
        value: ''
    },{
        groupName: lang.sample,
        groupId: 2,
        label: lang.carBodyCode,
        name: 'codes',
        controlType: 'string',
        valueSource: 'reportAttribute',
        sourceFieldName: 'reportCodes',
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
        value: ''
    },{
        groupName: lang.basic,
        groupId: 3,
        label: lang.part,
        name: 'partId',
        controlType: 'part',
        valueSource: 'reportAttribute',
        sourceFieldName: 'partId',
        value: ''
    },{
        groupName: lang.basic,
        groupId: 3,
        label: lang.dimension,
        name: 'features',
        controlType: 'settingFeatures',
        valueSource: 'specified',
        value: []
    },{
        groupName: lang.basic,
        groupId: 3,
        label: lang.specifiesTheHorizontalAxisNumericalRange,
        name: 'axisXAutoRange',
        controlType: 'checkbox',
        valueSource: 'specified',
        value: false
    },{
        groupName: lang.basic,
        groupId: 3,
        label: lang.axisXMin,
        name: 'axisXMin',
        controlType: 'number',
        valueSource: 'specified',
        value: 0
    },{
        groupName: lang.basic,
        groupId: 3,
        label: lang.axisXMax,
        name: 'axisXMax',
        controlType: 'number',
        valueSource: 'specified',
        value: 0
    },{
        groupName: lang.basic,
        groupId: 3,
        label: lang.specifiesTheVerticalAxisNumericalRange,
        name: 'axisYAutoRange',
        controlType: 'checkbox',
        valueSource: 'specified',
        value: false
    },{
        groupName: lang.basic,
        groupId: 3,
        label: lang.axisYMin,
        name: 'axisYMin',
        controlType: 'number',
        valueSource: 'specified',
        value: 0
    },{
        groupName: lang.basic,
        groupId: 3,
        label: lang.axisYMax,
        name: 'axisYMax',
        controlType: 'number',
        valueSource: 'specified',
        value: 0
    },{
        groupName: lang.basic,
        groupId: 3,
        label: lang.deviationValueMagnification,
        name: 'deviationScaleTimes',
        controlType: 'number',
        controlProps: {
            step: 10,
        },
        valueSource: 'specified',
        value: 100
    }];
}