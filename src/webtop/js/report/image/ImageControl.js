/**
 * Created by benyue.liu on 2017/4/18.
 */
import React, {Component} from 'react';
import * as objectUtility from '../../utilities/objectUtility';
import ImageBox from './ImageBox';

class ImageControl extends Component {

    constructor(props){
        super(props);
        this.state = {
            loadingImage: false
        };
    }

    render() {
        const {selected,componentState,isZoom} = this.props;
        const {top,left,width,height,imageData,borderColor=[0,0,0],borderWidth,borderType} = objectUtility.integratedReportComponentData(this.props);
        const borderColorRGB = `rgb(${borderColor[0]},${borderColor[1]},${borderColor[2]})`;
        const defaultStyle = {
            position: 'absolute',
            top,
            left,
            width,
            height,
            border: `${borderWidth}px ${borderType} ${borderColorRGB}`
        };
        let zoomClassName = 'v-hide-div';
        let componentClassName = '';
        if(selected){
            componentClassName = 'v-primary-border';
        }
        if(isZoom){
            zoomClassName = '';
        }
        const imageParams = {width,height,imageData};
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

module.exports = ImageControl;