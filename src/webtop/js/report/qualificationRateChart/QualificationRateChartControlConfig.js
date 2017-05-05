/**
 * Created by benyue.liu on 2017/4/26.
 */
export function getQualificationRateChartConfig(lang) {
    return [{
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
    },{
        id: 'partId',
        label: lang.part,
        controlType: 'SelectPart',
        controlProps: {
            value: ''
        }
    },{
        id: 'sampleSet',
        label: lang.sample,
        controlType: 'SampleSet',
        controlProps: {
            value: {
                timeFrom: '',
                timeTo: '',
                codes: '',
                limit: ''
            }
        }
    },{
        id: 'productionTrend',
        label: lang.productionTrend,
        controlType: 'ProductionTrendSet',
        controlProps: {
            value: {
                isTrendSelected: true,
                isSpecSelected: true,
                isRejectSelected: true,
                isUndeterminedSelected: false,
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
    }];
}