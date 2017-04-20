/**
 * Created by benyue.liu on 2017/4/19.
 */
export function getTextConfig(lang) {
    return [{
        id: 'fontType',
        label: lang.font,
        controlType: 'TextSet',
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