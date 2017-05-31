/**
 * Created by benyue.liu on 2017/4/14.
 */
import React, {Component, PropTypes} from 'react';

class ZoomComponent extends Component {

    render() {
        const {current} = this.props;
        const {type} = current || {};
        let componentStyle = this.getComponentStyle();
        const {top,left,width,height} = componentStyle;
        let defaultStyle = {position: 'absolute',top,left,width,height,zIndex: 110};
        if(type == 'dimensionChart'){
            return null;
        }else if(type == 'dimensionAttribute'){
            defaultStyle.height = 90;
            return <ul className="v-report-zoom" style={defaultStyle} onMouseDown={this.handleMoveComponent.bind(this)}>
                <li className="v-zoom-w-resize" onMouseDown={(e) => this.handleZoomComponent(e,'w',componentStyle)}/>
                <li className="v-zoom-e-resize" onMouseDown={(e) => this.handleZoomComponent(e,'e',componentStyle)}/>
            </ul>;
        }else if(type == 'line'){
            const {beginX,beginY,endX,endY} = componentStyle;
            const ulStyle = {
                position: 'absolute',
                zIndex: 110,
                top: beginY < endY ? beginY - 1 : endY - 1,
                left: beginX < endX ? beginX - 1 : endX - 1,
                width: Math.abs(beginX - endX) + 2,
                height: Math.abs(beginY - endY) + 2,
            };
            const leftStyle = {
                left: beginX ? beginX - ulStyle.left - 5 : -5,
                top: beginY ? beginY - ulStyle.top - 5 : -5,
            };
            const rightStyle = {
                left: endX ? endX - ulStyle.left - 5 : -5,
                top: endY ? endY- ulStyle.top - 5 : -5,
            };
            return (
                <ul className="v-report-line-zoom" style={ulStyle} onMouseDown={this.handleMoveComponent.bind(this)}>
                    <li className="v-zoom-line-resize" style={leftStyle}
                        onMouseDown={(e) => this.handleZoomComponent(e,'left',componentStyle)}/>
                    <li className="v-zoom-line-resize" style={rightStyle}
                        onMouseDown={(e) => this.handleZoomComponent(e,'right',componentStyle)}/>
                </ul>
            )
        }
        return <ul className="v-report-zoom" style={defaultStyle} onMouseDown={this.handleMoveComponent.bind(this)}>
            <li className="v-zoom-nw-resize" onMouseDown={(e) => this.handleZoomComponent(e,'nw',componentStyle)}/>
            <li className="v-zoom-n-resize" onMouseDown={(e) => this.handleZoomComponent(e,'n',componentStyle)}/>
            <li className="v-zoom-ne-resize" onMouseDown={(e) => this.handleZoomComponent(e,'ne',componentStyle)}/>
            <li className="v-zoom-w-resize" onMouseDown={(e) => this.handleZoomComponent(e,'w',componentStyle)}/>
            <li className="v-zoom-e-resize" onMouseDown={(e) => this.handleZoomComponent(e,'e',componentStyle)}/>
            <li className="v-zoom-sw-resize" onMouseDown={(e) => this.handleZoomComponent(e,'sw',componentStyle)}/>
            <li className="v-zoom-s-resize" onMouseDown={(e) => this.handleZoomComponent(e,'s',componentStyle)}/>
            <li className="v-zoom-se-resize" onMouseDown={(e) => this.handleZoomComponent(e,'se',componentStyle)}/>
        </ul>
    }

    handleMoveComponent(e){
        const {onMove} = this.props;
        onMove && onMove(e);
    }

    handleZoomComponent(e,zoomType,style){
        e = e || window.event;
        e.stopPropagation();
        const {onZoom} = this.props;
        onZoom && onZoom(e,zoomType,style);
    }

    getComponentStyle(){
        const {current} = this.props;
        const {attributes} = current || {};
        let componentStyle = {};
        if(attributes){
            if(attributes.top){
                componentStyle.top = attributes.top.value;
            }
            if(attributes.left){
                componentStyle.left = attributes.left.value;
            }
            if(attributes.width){
                componentStyle.width = attributes.width.value;
            }
            if(attributes.height){
                componentStyle.height = attributes.height.value;
            }
            if(attributes.beginX){
                componentStyle.beginX = attributes.beginX.value;
            }
            if(attributes.beginY){
                componentStyle.beginY = attributes.beginY.value;
            }
            if(attributes.endX){
                componentStyle.endX = attributes.endX.value;
            }
            if(attributes.endY){
                componentStyle.endY = attributes.endY.value;
            }
        }
        return componentStyle;
    }
}

module.exports = ZoomComponent;