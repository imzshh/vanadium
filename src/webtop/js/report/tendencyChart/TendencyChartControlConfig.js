/**
 * Created by benyue.liu on 2017/4/20.
 */
export function getTendencyChartConfig(lang) {
    return [{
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
        id: 'dimensionId',
        label: lang.dimension,
        controlType: 'SelectDimension',
        controlProps: {
            value: ''
        }
    },{
        id: 'chartType',
        label: lang.chartType,
        controlType: 'RadioGroup',
        controlProps: {
            value: 'line'
        },
        children: [{
            id: 'line',
            value: 'line',
            label: lang.line
        },{
            id: 'bar',
            value: 'bar',
            label: lang.bar
        }]
    },{
        id: 'valueType',
        label: lang.showValue,
        controlType: 'RadioGroup',
        controlProps: {
            value: 'deviation'
        },
        children: [{
            id: 'deviation',
            value: 'deviation',
            label: lang.deviation
        },{
            id: 'measured',
            value: 'measured',
            label: lang.measured
        }]
    },{
        id: 'isShowNullValue',
        label: lang.isShowNullValue,
        controlType: 'Checkbox',
        controlProps: {
            checked: false
        }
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