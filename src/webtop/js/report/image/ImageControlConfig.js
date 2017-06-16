export function getImageConfig(lang) {
    return [{
        groupName: lang.size,
        groupId: 2,
        label: lang.top,
        name: 'top',
        controlType: 'number',
        valueSource: 'specified',
        value: 0
    },{
        groupName: lang.size,
        groupId: 2,
        label: lang.left,
        name: 'left',
        controlType: 'number',
        valueSource: 'specified',
        value: 0
    },{
        groupName: lang.size,
        groupId: 2,
        label: lang.height,
        name: 'height',
        controlType: 'number',
        valueSource: 'specified',
        value: 200
    },{
        groupName: lang.size,
        groupId: 2,
        label: lang.width,
        name: 'width',
        controlType: 'number',
        valueSource: 'specified',
        value: 200
    },{
        groupName: lang.size,
        groupId: 2,
        label: lang.zIndex,
        name: 'zIndex',
        controlType: 'number',
        controlProps: {
            min: 1,
            max: 20,
            step: 1
        },
        valueSource: 'specified',
        value: 1
    },{
        groupName: lang.basic,
        groupId: 1,
        label: lang.image,
        name: 'imageData',
        controlType: 'image',
        controlProps: {
            type: 'image',
            title: lang.uploadImg,
            originalSize: true
        },
        valueSource: 'specified',
        value: ''
    }];
}