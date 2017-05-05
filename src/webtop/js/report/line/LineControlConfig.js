/**
 * Created by benyue.liu on 2017/4/20.
 */
export function getLineConfig(lang) {
    return [{
        id: 'lineType',
        label: lang.straightLine,
        controlType: 'LineSet',
        controlProps: {
            value: {
                g: 0,
                b: 0,
                r: 0,
                width: 2,
                type: 'solid'
            }
        }
    }];
}