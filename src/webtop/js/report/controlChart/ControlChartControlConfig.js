/**
 * Created by benyue.liu on 2017/4/18.
 */
export function getControlChartConfig(lang) {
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
        id: 'controlChartModes',
        label: lang.controlChartModel,
        controlType: 'Select',
        controlProps: {
            value: 'Average-Range'
        },
        children: [{
            id: 'Average-Range',
            value: 'Average-Range',
            label: lang.averageAndRange
        },{
            id: 'Average-StandardDeviation',
            value: 'Average-StandardDeviation',
            label: lang.averageAndStandardDeviation
        },{
            id: 'Individual-MovingRange',
            value: 'Individual-MovingRange',
            label: lang.individualMovingRange
        }]
    },{
        id: 'subGroupCapacity',
        label: lang.subGroupCapacity,
        controlType: 'InputNumber',
        controlProps: {
            value: 5
        }
    }];
}