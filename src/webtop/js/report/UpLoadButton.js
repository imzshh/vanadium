/**
 * Created by benyue.liu on 2017/4/19.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Button} from 'antd';

class UpLoadButton extends Component {

    render(){
        const {lang,title} = this.props;
        return (
            <Button style={{position: 'relative'}}>
                {title || lang.uploadFile}
                <input type="file" className="v-report-upload-input" onChange={this.handleUploadImageClick.bind(this)}/>
            </Button>
        )
    }

    handleUploadImageClick(e){
        e = e || window.event;
        e.preventDefault();
        const {type} = this.props;
        if(type == 'image'){
            this.getImageData(e);
        }
    }

    getImageData(e){
        let f = e.target.files[0];
        if(!f){
            return;
        }
        let reader = new FileReader();
        let self = this,ireg = /image\/.*/i;
        if(f.type && f.type.match(ireg)){
            reader.onload = (function(file) {
                return function(e) {
                    const {onChange} = self.props;
                    let result = this.result;
                    let data = result.substring(result.indexOf('base64,') + 7);
                    const imageObj = new Image();
                    imageObj.onload = function(){
                        const width = imageObj.width;
                        const height = imageObj.height;
                        onChange && onChange({
                            imgData: data,
                            width,
                            height
                        });
                    };
                    imageObj.src= result;
                };
            })(f);
            reader.readAsDataURL(f);
        }
    }
}

export default reduxUtility.connectComponent({
    component: UpLoadButton,
    stateProps: [
        'lang'
    ],
    actionProps: []
});