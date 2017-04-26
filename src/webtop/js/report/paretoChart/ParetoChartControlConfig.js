/**
 * Created by benyue.liu on 2017/4/26.
 */
export function getParetoChartConfig(lang) {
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
        id: 'baseLineSet',
        controlType: 'BaseLineSet',
        controlProps: {
            value: {
                statType: 'Average',
                avgLine:0.2,
                rangeLine: 0.2,
                sigmaLine: 0.2,
                sixSigmaLine: 1.33,
                cpLine: 3,
                cpkLine: 3,
                specLine: 0
            }
        }
    },{
        id: 'displayLine',
        label: lang.verticalLine,
        controlType: 'InputNumber',
        itemAfter: '%',
        controlProps: {
            value: 5
        }
    },{
        id: 'orderByDesc',
        label: lang.orderMode,
        controlType: 'RadioGroup',
        controlProps: {
            value: true
        },
        children: [{
            id: 'asc',
            value: false,
            label: lang.asc
        },{
            id: 'desc',
            value: true,
            label: lang.desc
        }]
    }];
}