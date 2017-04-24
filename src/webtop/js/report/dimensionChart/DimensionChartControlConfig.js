/**
 * Created by benyue.liu on 2017/4/20.
 */
export function getDimensionChartConfig(lang) {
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
        id: 'statisticParams',
        label: lang.statisticParams,
        controlType: 'StatisticParamsSet',
        controlProps: {
            value: []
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
            noWH: true,
            value: {
                top: '',
                left: ''
            }
        }
    }];
}