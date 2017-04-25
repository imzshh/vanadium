/**
 * Created by benyue.liu on 2017/4/25.
 */
export function getNodeConfig(lang) {
    return [{
        id: 'nodeSet',
        label: lang.node,
        controlType: 'NodeSet',
        controlProps: {
            value: {
                querySamplesOption: {
                    querySamplePeriod: ''
                },
                statisticTypes: [],
                targetId: '',
                targetType: '',
                title: ''
            }
        }
    },{
        id: 'imageData',
        label: lang.image,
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
                width: 200,
                height: 200
            }
        }
    }];
}