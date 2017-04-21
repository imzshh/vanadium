/**
 * Created by benyue.liu on 2017/4/18.
 */
export function getHistogramChartConfig(lang) {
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