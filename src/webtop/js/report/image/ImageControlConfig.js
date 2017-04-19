export function getImageConfig(lang) {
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