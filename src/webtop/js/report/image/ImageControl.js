/**
 * Created by benyue.liu on 2017/4/18.
 */
import React, {Component, PropTypes} from 'react';
import * as objectUtility from '../../utilities/objectUtility';

class ImageControl extends Component {

    render() {
        const {selected,componentState} = this.props;
        const {top,left,width,height,imageData = '',zIndex} = objectUtility.integratedReportComponentData(this.props);
        let defaultStyle = {position: 'absolute',top,left,width,height,zIndex};
        let zoomClassName = 'v-hide-div';
        if(selected){
            defaultStyle = Object.assign(defaultStyle,{zIndex: 100});
            zoomClassName = '';
        }
        const imgClassName = componentState == 'view' ? 'v-report-image' : 'v-report-image v-cursor-move';
        const divClassName = componentState == 'view' ? 'v-report-image v-report-image-text' : 'v-report-image v-report-image-text v-cursor-move';
        return (
            <div style={defaultStyle}>
                <div className="v-background-color-white v-report-chart v-overflow-hidden" onMouseDown={this.handleSelectCurrentImageComponent.bind(this)}>
                    {
                        imageData ? <img src={imageData} alt="No image selected" width={defaultStyle.width}
                                         height={defaultStyle.height} className={imgClassName}/> :
                            <div className={divClassName}>
                                <div className="v-report-image-center">No image selected</div>
                            </div>
                    }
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

    componentDidMount(){
        const {componentState,onLoaded} = this.props;
        if(componentState == "export"){
            onLoaded && onLoaded();
        }
    }

    handleSelectCurrentImageComponent(e){
        e = e || window.event;
        const {onSet,component,index} = this.props;
        onSet && onSet(e,component,index);
    }

    handleZoomImageComponent(e,type,style){
        e = e || window.event;
        e.stopPropagation();
        const {onZoom} = this.props;
        onZoom && onZoom(e,type,style);
    }
}

module.exports = ImageControl;