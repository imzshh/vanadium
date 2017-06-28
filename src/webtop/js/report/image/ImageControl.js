/**
 * Created by benyue.liu on 2017/4/18.
 */
import React, {Component} from 'react';
import * as objectUtility from '../../utilities/objectUtility';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as typeUtility from '../../utilities/typeUtility';
import ImageBox from './ImageBox';
import {getImageConfig} from './ImageControlConfig';

class ImageControl extends Component {

    constructor(props){
        super(props);
        this.state = {
            loadingImage: false
        };
    }

    render() {
        const {selected,componentState,isZoom,lang} = this.props;
        const formConfig = getImageConfig(lang);
        const {top,left,width,height,imageData,borderColor,borderWidth,borderType,imageZoom=1} = objectUtility.integratedReportComponentData(this.props,formConfig);
        let imageHeight = height;
        if(imageData && typeUtility.isString(imageData) && width != null && height != null){
            imageHeight = Math.floor(width / imageZoom);
        }
        const defaultStyle = {
            position: 'absolute',
            top,
            left,
            width: width,
            height: imageHeight,
            border: '1px solid #ffffff'
        };
        let zoomClassName = 'v-hide-div';
        let componentClassName = '';
        if(selected){
            componentClassName = 'v-primary-border';
        }
        if(isZoom){
            zoomClassName = '';
        }
        const imageParams = {width,height: imageHeight,imageData,borderColor,borderWidth,borderType,imageZoom};
        return (
            <div style={defaultStyle} className={componentClassName}>
                <div className="v-report-chart v-overflow-hidden" onMouseDown={this.handleMoveImage.bind(this)} onClick={this.handleSelectImage.bind(this)}>
                    <ImageBox params={imageParams} componentState={componentState} onLoaded={this.handleListenImageLoaded.bind(this)}
                              onUpLoadImage={this.handleListenUpLoadImage.bind(this)}/>
                </div>
                <div className={zoomClassName}>
                    <div className="v-zoom-w-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomImageComponent(e,'w',defaultStyle)}></div>
                    <div className="v-zoom-e-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomImageComponent(e,'e',defaultStyle)}></div>
                </div>
            </div>
        )
    }

    handleListenImageLoaded(){
        const {onLoaded} = this.props;
        onLoaded && onLoaded();
    }

    handleListenUpLoadImage(data){
        const {onUpLoadImage,component,index} = this.props;
        const {attributes} = component || {};
        const {imgData,width,height} = data || {};
        let attributesJson = attributes && Object.assign({},attributes);
        if(attributesJson.imageData){
            attributesJson.imageData.value = imgData;
        }
        if(attributesJson.width && width){
            attributesJson.width.value = width;
        }
        if(attributesJson.height && height){
            attributesJson.height.value = height;
        }
        const currentComponent = Object.assign({},component,{attributes: attributesJson});
        onUpLoadImage && onUpLoadImage(currentComponent,index);
    }

    handleMoveImage(e){
        e = e || window.event;
        const {onMove,component,index} = this.props;
        onMove && onMove(e,component,index);
    }

    handleSelectImage(e){
        e = e || window.event;
        const {onSelect,component,index} = this.props;
        onSelect && onSelect(e,component,index);
    }

    handleZoomImageComponent(e,type,style){
        e = e || window.event;
        e.stopPropagation();
        const {onZoom} = this.props;
        onZoom && onZoom(e,type,style);
    }
}

export default reduxUtility.connectComponent({
    component: ImageControl,
    stateProps: [
        'lang'
    ],
    actionProps: [
    ]
});