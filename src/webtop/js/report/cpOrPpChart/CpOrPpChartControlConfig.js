/**
 * Created by benyue.liu on 2017/4/25.
 */
export function getCpOrPpChartConfig(lang) {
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
        id: 'reportStatType',
        label: lang.paramSelect,
        controlType: 'RadioGroup',
        controlProps: {
            value: 'Cp'
        },
        children: [{
            id: 'Cp',
            value: 'Cp',
            label: 'CP',
            childrenControlType: 'Radio',
            style: {
                display: 'block'
            }
        },{
            id: 'Cpk',
            value: 'Cpk',
            label: 'CPK',
            childrenControlType: 'Radio',
            style: {
                display: 'block'
            }
        },{
            id: 'Pp',
            value: 'Pp',
            label: 'PP',
            childrenControlType: 'Radio',
            style: {
                display: 'block'
            }
        },{
            id: 'Ppk',
            value: 'Ppk',
            label: "PPK",
            childrenControlType: 'Radio',
            style: {
                display: 'block'
            }
        }]
    },{
        id: 'directionSelected',
        label: lang.directionSelect,
        controlType: 'CheckboxGroup',
        controlProps: {
            options: [{ label: 'X', value: 'x' },{ label: 'Y', value: 'y' },{ label: 'Z', value: 'z' }],
            value: ['x','y','z']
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