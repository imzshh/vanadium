/**
 * Created by benyue.liu on 2017/6/16.
 */
import React, {Component} from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as typeUtility from '../../utilities/typeUtility';
import * as uploadUtility from '../../utilities/uploadUtility';
import {message} from 'antd';
import DefaultContentPromptControl from '../DefaultContentPromptControl';
import LoadingControl from '../LoadingControl';

class ImageBox extends Component {

    constructor(props){
        super(props);
        this.state = {
            loadingImage: false
        };
    }

    render() {
        const {params,componentState,lang} = this.props;
        const {loadingImage} = this.state;
        const {width,height,imageData,borderColor,borderWidth,borderType,imageZoom} = params || {};
        const imgClassName = componentState == 'view' ? 'v-report-image' : 'v-report-image v-cursor-move';
        let imageWidth = width && width - 2;
        let imageHeight = height && height - 2;
        if(imageData && typeUtility.isString(imageData) && width !=null && height != null){
            if(width/height > imageZoom){
                imageWidth = Math.floor(height * imageZoom);
            }else if(width/height < imageZoom){
                imageHeight = Math.floor(width / imageZoom);
            }
        }
        const imageStyle = {
            position: 'absolute',
            top: 0,
            left: 0,
            width: imageWidth,
            height: imageHeight,
            border: `${borderWidth}px ${borderType} ${borderColor}`
        };
        return (
            <div className="v-background-color-white v-report-chart">
                {
                    imageData && typeUtility.isString(imageData) && <img src={imageData} alt="No image selected" width={imageWidth}
                                     height={imageHeight} className={imgClassName} style={imageStyle}/>
                }
                <LoadingControl isLoading={loadingImage} title={lang.uploading}/>
                <DefaultContentPromptControl isShow={!imageData && !loadingImage} title="No image selected"/>
            </div>
        )
    }

    componentDidMount(){
        this.isMountedImageFlag = true;
        const {componentState,onLoaded,params,repositories,listRepositories} = this.props;
        if(!repositories){
            listRepositories();
        }
        const {imageData} = params || {};
        if(imageData && typeUtility.isObject(imageData)){
            this.setState({
                loadingImage: true
            },() => {
                this.uploadImageRequest(imageData);
            });
        }else{
            if(componentState == "export"){
                onLoaded && onLoaded();
            }
        }
    }

    componentDidUpdate(nextProps,nextState){
        const {onLoaded,componentState} = this.props;
        const {imageData} = this.props.params || {};
        const nextImageData = nextProps.params.imageData;
        if(imageData != nextImageData){
            if(imageData && typeUtility.isObject(imageData)){
                this.setState({
                    loadingImage: true
                },() => {
                    this.uploadImageRequest(imageData);
                });
            }else{
                if(componentState == "export"){
                    onLoaded && onLoaded();
                }
            }
        }
    }

    componentWillUnmount(){
        this.isMountedImageFlag = false;
    }

    uploadImageRequest(file){
        const {setError,repositories,lang,onUpLoadImage} = this.props;
        uploadUtility.uploadImage(file,repositories,(err,data) => {
            if(this.isMountedImageFlag){
                if(err){
                    if(err == 'not a picture'){
                        this.setState({
                            loadingImage: false
                        },() => {
                            onUpLoadImage && onUpLoadImage();
                            message.error(lang.pleaseSelectImage);
                        });
                    }else{
                        setError && setError(err);
                    }
                    return false;
                }
                this.setState({
                    loadingImage: false
                },() => {
                    onUpLoadImage && onUpLoadImage(data);
                });
            }
        });
    }
}

export default reduxUtility.connectComponent({
    component: ImageBox,
    stateProps: [
        'lang',
        'repositories'
    ],
    actionProps: [
        'setError',
        'listRepositories'
    ]
});