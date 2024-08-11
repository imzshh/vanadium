/**
 * Created by benyue.liu on 2017/4/20.
 */
import { lineRedColor } from '../_reportVariables';

export function getLineConfig(lang) {
    return [
        {
            groupName: lang.basic,
            groupId: 1,
            label: 'beginX',
            name: 'beginX',
            controlType: 'number',
            valueSource: 'specified',
            value: 0,
        },
        {
            groupName: lang.basic,
            groupId: 1,
            label: 'beginY',
            name: 'beginY',
            controlType: 'number',
            valueSource: 'specified',
            value: 0,
        },
        {
            groupName: lang.basic,
            groupId: 1,
            label: 'endX',
            name: 'endX',
            controlType: 'number',
            valueSource: 'specified',
            value: 0,
        },
        {
            groupName: lang.basic,
            groupId: 1,
            label: 'endY',
            name: 'endY',
            controlType: 'number',
            valueSource: 'specified',
            value: 0,
        },
        {
            groupName: lang.straightLine,
            groupId: 2,
            label: lang.color,
            name: 'lineColor',
            controlType: 'color',
            valueSource: 'specified',
            value: lineRedColor,
        },
        {
            groupName: lang.straightLine,
            groupId: 2,
            label: lang.lineWidth,
            name: 'lineWidth',
            controlType: 'number',
            controlProps: {
                min: 1,
                max: 10,
            },
            valueSource: 'specified',
            value: 1,
        },
        {
            groupName: lang.straightLine,
            groupId: 2,
            label: lang.lineType,
            name: 'lineType',
            controlType: 'select',
            controlProps: {
                children: [
                    {
                        name: lang.solidLine,
                        value: 'solid',
                    },
                    {
                        name: lang.dashedLine,
                        value: 'dashed',
                    },
                ],
            },
            valueSource: 'specified',
            value: 'solid',
        },
        {
            name: 'zoomType',
            value: 'right',
        },
    ];
}
