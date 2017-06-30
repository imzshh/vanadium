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
        this.zoomType = null;
        this.imageZoomRate = null;
        this.lastPositionLeft = null;
        this.lastPositionTop = null;
        this.lastPositionWidth = null;
        this.lastPositionHeight = null;
    }

    render() {
        const {selected,componentState,isZoom,lang,isMoving,isZooming} = this.props;
        const zoomType = this.zoomType;
        const imageZoomRate = this.imageZoomRate;
        const formConfig = getImageConfig(lang);
        const {top,left,width,height,imageData,borderColor,borderWidth,borderType} = objectUtility.integratedReportComponentData(this.props,formConfig);
        this.lastPositionLeft == null && (this.lastPositionLeft = left);
        this.lastPositionTop == null && (this.lastPositionTop = top);
        this.lastPositionWidth == null && (this.lastPositionWidth = width);
        this.lastPositionHeight == null && (this.lastPositionHeight = height);
        let imageTop = top;
        let imageLeft = left;
        let imageWidth = width;
        let imageHeight = height;
        if(isZooming && imageData && typeUtility.isString(imageData) && width != null && height != null) {
            if (zoomType == 'nw') {
                if (height != this.lastPositionHeight && height > 1) {
                    this.lastPositionHeight = height;
                    this.lastPositionLeft = left;
                    this.lastPositionTop = top;
                    imageWidth = Math.round(height * imageZoomRate);
                    imageLeft = left + width - imageWidth;
                    this.lastPositionLeft = imageLeft;
                    this.lastPositionWidth = imageWidth;
                } else {
                    imageTop = this.lastPositionTop;
                    imageLeft = this.lastPositionLeft;
                    imageWidth = this.lastPositionWidth;
                }
            } else if (zoomType == 'ne') {
                if (height != this.lastPositionHeight && height > 1) {
                    this.lastPositionHeight = height;
                    this.lastPositionTop = top;
                    imageWidth = Math.round(height * imageZoomRate);
                    this.lastPositionWidth = imageWidth;
                } else {
                    imageTop = this.lastPositionTop;
                    imageWidth = this.lastPositionWidth;
                    imageHeight = this.lastPositionHeight;
                }
            } else if (zoomType == 'sw') {
                if (width != this.lastPositionWidth && width > 1) {
                    this.lastPositionLeft = left;
                    this.lastPositionWidth = width;
                    imageHeight = Math.round(width / imageZoomRate);
                    this.lastPositionHeight = imageHeight;
                } else {
                    imageLeft = this.lastPositionLeft;
                    imageHeight = this.lastPositionHeight;
                    imageWidth = this.lastPositionWidth;
                }
            } else if (zoomType == 'se') {
                if (width / height > imageZoomRate) {
                    imageWidth = Math.round(height * imageZoomRate);
                    this.lastPositionWidth = imageWidth;
                } else if (width / height < imageZoomRate) {
                    imageHeight = Math.round(width / imageZoomRate);
                    this.lastPositionHeight = imageHeight;
                }
            } else if (zoomType == 'n') {
                this.lastPositionHeight = imageHeight;
            } else if (zoomType == 's') {
                this.lastPositionHeight = imageHeight;
            } else if (zoomType == 'w') {
                this.lastPositionWidth = imageWidth;
            } else if (zoomType == 'e') {
                this.lastPositionWidth = imageWidth;
            }
        } else if (!isMoving && !isZooming) {
            imageWidth = this.lastPositionWidth;
            imageHeight = this.lastPositionHeight;
        }
        const defaultStyle = {
            position: 'absolute',
            top: imageTop,
            left: imageLeft,
            width: imageWidth,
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
        const imageParams = {width:imageWidth,height: imageHeight,imageData,borderColor,borderWidth,borderType};
        return (
            <div style={defaultStyle} className={componentClassName}>
                <div className="v-report-chart v-overflow-hidden" onMouseDown={this.handleMoveImage.bind(this)} onClick={this.handleSelectImage.bind(this)}>
                    <ImageBox params={imageParams} componentState={componentState} onLoaded={this.handleListenImageLoaded.bind(this)}
                              onUpLoadImage={this.handleListenUpLoadImage.bind(this)}/>
                </div>
                <div className={zoomClassName}>
                    <div className="v-zoom-nw-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomImageComponent(e,'nw',defaultStyle)}></div>
                    <div className="v-zoom-n-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomImageComponent(e,'n',defaultStyle)}></div>
                    <div className="v-zoom-ne-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomImageComponent(e,'ne',defaultStyle)}></div>
                    <div className="v-zoom-w-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomImageComponent(e,'w',defaultStyle)}></div>
                    <div className="v-zoom-e-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomImageComponent(e,'e',defaultStyle)}></div>
                    <div className="v-zoom-sw-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomImageComponent(e,'sw',defaultStyle)}></div>
                    <div className="v-zoom-s-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomImageComponent(e,'s',defaultStyle)}></div>
                    <div className="v-zoom-se-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomImageComponent(e,'se',defaultStyle)}></div>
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
        const {onMove,index} = this.props;
        const newComponent = this.resetComponentData();
        onMove && onMove(e,newComponent,index);
    }

    handleSelectImage(e){
        e = e || window.event;
        const {onSelect,index} = this.props;
        const newComponent = this.resetComponentData();
        onSelect && onSelect(e,newComponent,index);
    }

    resetComponentData(){
        const {component} = this.props;
        const componentJson = Object.assign({},component);
        if(this.lastPositionTop && componentJson.top){
            componentJson.top.value = this.lastPositionTop;
        }
        if(this.lastPositionLeft && componentJson.left){
            componentJson.left.value = this.lastPositionLeft;
        }
        if(this.lastPositionWidth && componentJson.width){
            componentJson.width.value = this.lastPositionWidth;
        }
        if(this.lastPositionHeight && componentJson.height){
            componentJson.height.value = this.lastPositionHeight;
        }
        return componentJson;
    }

    handleZoomImageComponent(e,type,style){
        e = e || window.event;
        e.stopPropagation();
        const {width,height} = style;
        this.zoomType = type;
        this.imageZoomRate = width / height;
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