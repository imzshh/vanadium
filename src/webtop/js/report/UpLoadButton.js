/**
 * Created by benyue.liu on 2017/4/19.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as uploadUtility from '../utilities/uploadUtility';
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

    componentDidMount(){
        this.isMountedFlag = true;
        const {repositories,listRepositories} = this.props;
        if(!repositories){
            listRepositories();
        }
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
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
        this.uploadImageRequest(f);
    }

    uploadImageRequest(file){
        const {setError,repositories,onChange} = this.props;
        uploadUtility.uploadImage(file,repositories,(err,data) => {
            if(this.isMountedFlag){
                if(err){
                    setError && setError(err);
                    return false;
                }
                onChange && onChange({
                    imgData: data.imgData,
                    width: data.width,
                    height: data.height
                });
            }
        });
    }
}

export default reduxUtility.connectComponent({
    component: UpLoadButton,
    stateProps: [
        'lang',
        'repositories'
    ],
    actionProps: [
        'setError',
        'listRepositories'
    ]
});