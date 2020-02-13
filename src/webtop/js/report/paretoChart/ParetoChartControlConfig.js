/**
 * Created by benyue.liu on 2017/4/26.
 */
import {borderColor} from '../_reportVariables';

export function getParetoChartConfig(lang) {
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
        valueSource: 'specified',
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
        valueSource: 'specified',
        value: ''
    },{
        groupName: lang.sample,
        groupId: 2,
        label: lang.carBodyCode,
        name: 'codes',
        controlType: 'string',
        valueSource: 'specified',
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
        valueSource: 'specified',
        value: ''
    },{
        groupName: lang.basic,
        groupId: 3,
        label: lang.part,
        name: 'partId',
        controlType: 'part',
        valueSource: 'specified',
        value: ''
    },{
        groupName: lang.basic,
        groupId: 3,
        label: lang.region,
        name: 'regionId',
        controlType: 'regionId',
        valueSource: 'specified',
        relevanceSource: 'DataSourceName',
        relevanceFields: "",
        value: ''
    },{
        groupName: lang.basic,
        groupId: 3,
        label: lang.statisticType,
        name: 'statType',
        controlType: 'select',
        controlProps: {
            children: [{
                value: 'Average',
                name: lang.average
            },{
                value: 'Range',
                name: lang.range
            },{
                value: 'Sigma',
                name: lang.sigma
            },{
                value: 'SixSigma',
                name: lang.sixSigma
            },{
                value: 'CP',
                name: lang.cpValue
            },{
                value: 'CPK',
                name: lang.cpkValue
            },{
                value: 'PP',
                name: lang.ppValue
            },{
                value: 'PPK',
                name: lang.ppkValue
            },{
                value: 'SPEC',
                name: lang.percentageOfPass
            }]
        },
        valueSource: 'specified',
        value: 'Average'
    },{
        groupName: lang.basic,
        groupId: 3,
        label: lang.baseLine,
        name: 'avgLine',
        valueSource: 'specified',
        relevanceSource: 'statType',
        relevanceFields: "Average",
        controlType: 'number',
        controlProps: {
            step: 0.01
        },
        value: 0.2
    },{
        groupName: lang.basic,
        groupId: 3,
        label: lang.baseLine,
        name: 'rangeLine',
        valueSource: 'specified',
        relevanceSource: 'statType',
        relevanceFields: "Range",
        controlType: 'number',
        controlProps: {
            step: 0.01
        },
        value: 0.2
    },{
        groupName: lang.basic,
        groupId: 3,
        label: lang.baseLine,
        name: 'sigmaLine',
        valueSource: 'specified',
        relevanceSource: 'statType',
        relevanceFields: "Sigma",
        controlType: 'number',
        controlProps: {
            step: 0.01,
        },
        value: 0.2
    },{
        groupName: lang.basic,
        groupId: 3,
        label: lang.baseLine,
        name: 'sixSigmaLine',
        valueSource: 'specified',
        relevanceSource: 'statType',
        relevanceFields: "SixSigma",
        controlType: 'number',
        controlProps: {
            step: 0.01,
        },
        value: 1.33
    },{
        groupName: lang.basic,
        groupId: 3,
        label: lang.baseLine,
        name: 'cpLine',
        valueSource: 'specified',
        relevanceSource: 'statType',
        relevanceFields: "CP",
        controlType: 'number',
        controlProps: {
            step: 0.01,
        },
        value: 3
    },{
        groupName: lang.basic,
        groupId: 3,
        label: lang.baseLine,
        name: 'cpkLine',
        valueSource: 'specified',
        relevanceSource: 'statType',
        relevanceFields: "CPK",
        controlType: 'number',
        controlProps: {
            step: 0.01,
        },
        value: 3
    },{
        groupName: lang.basic,
        groupId: 3,
        label: lang.baseLine,
        name: 'ppLine',
        valueSource: 'specified',
        relevanceSource: 'statType',
        relevanceFields: 'PP',
        controlType: 'number',
        controlProps: {
            step: 0.01,
        },
        value: 3
    },{
        groupName: lang.basic,
        groupId: 3,
        label: lang.baseLine,
        name: 'ppkLine',
        valueSource: 'specified',
        relevanceSource: 'statType',
        relevanceFields: 'PPK',
        controlType: 'number',
        controlProps: {
            step: 0.01,
        },
        value: 3
    },{
        groupName: lang.basic,
        groupId: 3,
        label: lang.baseLine,
        name: 'specLine',
        valueSource: 'specified',
        relevanceSource: 'statType',
        relevanceFields: "SPEC",
        controlType: 'number',
        controlProps: {
            step: 0.01,
        },
        value: 0
    },{
        groupName: lang.basic,
        groupId: 3,
        label: lang.verticalLine,
        name: 'displayLine',
        valueSource: 'specified',
        controlType: 'number',
        controlAfter: '%',
        value: 5
    },{
        groupName: lang.basic,
        groupId: 3,
        label: lang.orderMode,
        name: 'orderByDesc',
        valueSource: 'specified',
        controlType: 'radioGroup',
        controlProps: {
            children: [{
                value: false,
                name: lang.asc
            },{
                value: true,
                name: lang.desc
            }],
        },
        value: true
    }];
}