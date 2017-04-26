/**
 * Created by benyue.liu on 2017/4/26.
 */
export function getCIIChartConfig(lang) {
    return [{
        id: 'partId',
        label: lang.part,
        controlType: 'SelectPart',
        controlProps: {
            value: ''
        }
    },{
        id: 'statisticPeriodType',
        label: lang.reportType,
        controlType: 'RadioGroup',
        controlProps: {
            value: 1
        },
        children: [{
            id: 1,
            value: 1,
            label: lang.hourly,
            childrenControlType: 'Radio',
            style: {
                display: 'block'
            }
        },{
            id: 2,
            value: 2,
            label: lang.daily,
            childrenControlType: 'Radio',
            style: {
                display: 'block'
            }
        },{
            id: 4,
            value: 4,
            label: lang.weekly,
            childrenControlType: 'Radio',
            style: {
                display: 'block'
            }
        },{
            id: 8,
            value: 8,
            label: lang.monthly,
            childrenControlType: 'Radio',
            style: {
                display: 'block'
            }
        }]
    },{
        id: 'timeFrom',
        label: lang.startTime,
        controlType: 'DatePicker',
        controlProps: {
            showTime: true,
            format: 'YYYY-MM-DD HH:mm:ss',
            value: ''
        }
    },{
        id: 'timeTo',
        label: lang.endTime,
        controlType: 'DatePicker',
        controlProps: {
            showTime: true,
            format: 'YYYY-MM-DD HH:mm:ss',
            value: ''
        }
    },{
        id: 'targetLineValue',
        label: lang.targetLine,
        controlType: 'InputNumber',
        controlProps: {
            step: 0.01,
            min: 0,
            max: 100,
            value: 3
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