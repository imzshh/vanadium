/**
 * Created by benyue.liu on 2017/4/18.
 */
export function getHistogramChartConfig(lang) {
    return [{
        id: 'sampleSet',
        label: lang.startTime,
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