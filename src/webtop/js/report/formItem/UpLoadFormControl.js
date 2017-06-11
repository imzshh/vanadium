/**
 * Created by benyue.liu on 2017/6/11.
 */
import React, {Component} from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as uploadUtility from '../../utilities/uploadUtility';
import {Button} from 'antd';

class UpLoadFormControl extends Component {

    render(){
        const {lang,title} = this.props;
        return (
            <div>
                <Button style={{position: 'relative'}}>
                    {title || lang.uploadFile}
                    <input type="file" className="v-report-upload-input" onChange={this.handleUploadImageClick.bind(this)}/>
                </Button>
                <span className={features && features.length ? "v-report-delete-btn" : "v-hide-div"}
                      onClick={this.handleDeleteCurrentImage.bind(this)}>
                    <Icon type="close-circle-o" />
                </span>
            </div>
        )
    }

    shouldComponentUpdate(nextProps,nextState){
        const {value} = this.props;
        return nextProps.value != value;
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

    handleDeleteCurrentImage(){
        const {onChange} = this.props;
        onChange && onChange();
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
                onChange && onChange(data.imgData,data.width,data.height);
            }
        });
    }
}

export default reduxUtility.connectComponent({
    component: UpLoadFormControl,
    stateProps: [
        'lang',
        'repositories'
    ],
    actionProps: [
        'setError',
        'listRepositories'
    ]
});