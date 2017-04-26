/**
 * Created by benyue.liu on 2017/4/26.
 */
export function getSixSigmaChartConfig(lang) {
    return [{
        id: 'partId',
        label: lang.part,
        controlType: 'SelectPart',
        controlProps: {
            value: ''
        }
    },{
        id: 'threshold',
        label: lang.threshold,
        controlType: 'ThresholdSet',
        controlProps: {
            value: {
                spec: 3,
                reject: 4
            }
        }
    },{
        id: 'timeType',
        label: lang.timeType,
        controlType: 'TimeTypeSet',
        controlProps: {
            value: {
                timeFrom: '',
                timeTo: '',
                showType: '1',
                periodType: 2
            }
        }
    },{
        id: 'showFormatter',
        label: lang.showFormatter,
        controlType: 'RadioGroup',
        controlProps: {
            value: 'percentage'
        },
        children: [{
            id: 'percentage',
            value: 'percentage',
            label: lang.percentage
        },{
            id: 'number',
            value: 'number',
            label: lang.amount
        }]
    },{
        id: 'style',
        controlType: 'SizeSet',
        controlProps: {
            value: {
                top: '',
                left: '',
                width: 600,
                height: 200
            }
        }
    }];
}