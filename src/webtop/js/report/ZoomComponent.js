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
        let defaultStyle = {position: 'absolute',top,left,width,height};
        if(type == 'dimensionChart'){
            return null;
        }else if(type == 'dimensionAttribute'){
            return <ul className="v-report-zoom" style={defaultStyle}>
                <li className="v-zoom-w-resize" onMouseDown={this.handleZoomComponent.bind(this,'w')}/>
                <li className="v-zoom-e-resize" onMouseDown={this.handleZoomComponent.bind(this,'e')}/>
            </ul>;
        }else if(type == 'line'){
            const {beginX,beginY,endX,endY} = componentStyle;
            const ulStyle = {
                position: 'absolute',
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
                <ul className="v-report-line-zoom" style={ulStyle}>
                    <li className="v-zoom-line-resize" style={leftStyle}
                        onMouseDown={this.handleZoomComponent.bind(this,'left')}/>
                    <li className="v-zoom-line-resize" style={rightStyle}
                        onMouseDown={this.handleZoomComponent.bind(this,'right')}/>
                </ul>
            )
        }
        return <ul className="v-report-zoom" style={defaultStyle}>
            <li className="v-zoom-nw-resize" onMouseDown={this.handleZoomComponent.bind(this,'nw')}/>
            <li className="v-zoom-n-resize" onMouseDown={this.handleZoomComponent.bind(this,'n')}/>
            <li className="v-zoom-ne-resize" onMouseDown={this.handleZoomComponent.bind(this,'ne')}/>
            <li className="v-zoom-w-resize" onMouseDown={this.handleZoomComponent.bind(this,'w')}/>
            <li className="v-zoom-e-resize" onMouseDown={this.handleZoomComponent.bind(this,'e')}/>
            <li className="v-zoom-sw-resize" onMouseDown={this.handleZoomComponent.bind(this,'sw')}/>
            <li className="v-zoom-s-resize" onMouseDown={this.handleZoomComponent.bind(this,'s')}/>
            <li className="v-zoom-se-resize" onMouseDown={this.handleZoomComponent.bind(this,'se')}/>
        </ul>
    }

    handleZoomComponent(zoomType){
        const {onZoom} = this.props;
        const style = this.getComponentStyle();
        onZoom && onZoom(zoomType,style);
    }

    getComponentStyle(){
        const {current} = this.props;
        const {attributes} = current || {};
        let componentStyle = {};
        attributes && attributes.forEach(item => {
            switch (item.name){
                case 'top':
                    componentStyle.top = item.value;
                    break;
                case 'left':
                    componentStyle.left = item.value;
                    break;
                case 'width':
                    componentStyle.width = item.value;
                    break;
                case 'height':
                    componentStyle.height = item.value;
                    break;
                case 'beginX':
                    componentStyle.beginX = item.value;
                    break;
                case 'beginY':
                    componentStyle.beginY = item.value;
                    break;
                case 'endX':
                    componentStyle.endX = item.value;
                    break;
                case 'endY':
                    componentStyle.endY = item.value;
                    break;
            }
        });
        return componentStyle;
    }
}

module.exports = ZoomComponent;