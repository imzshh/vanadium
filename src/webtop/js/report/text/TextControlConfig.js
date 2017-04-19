/**
 * Created by benyue.liu on 2017/4/19.
 */
export function getTextConfig(lang) {
    return [{
        id: 'imageData',
        label: lang.uploadImg,
        controlType: 'UpLoadButton',
        controlProps: {
            value: '',
            title: lang.selectImage,
            type: 'image'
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